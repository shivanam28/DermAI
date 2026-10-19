"""Health check and case management. Every case endpoint requires a login and checks ownership."""
import logging
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, File, Query, Request, Response, UploadFile
from fastapi.responses import JSONResponse
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from .deps import get_current_user, get_db
from .errors import AppError
from .models import Case, CaseImage, User, new_id
from .schemas import CaseOut, ErrorResponse, ImageOut, UploadResponse
from .storage import StorageError
from .validation import ALLOWED_CONTENT_TYPES, ImageRejected, sanitize_filename, validate_image_bytes

log = logging.getLogger("dermai")
router = APIRouter()

AUTH_DOCS = {401: {"model": ErrorResponse, "description": "Missing, invalid or expired token."}}
CASE_404 = {404: {"model": ErrorResponse, "description": "No such case (or it belongs to another user)."}}
UPLOAD_DOCS = {
    **AUTH_DOCS, **CASE_404,
    413: {"model": ErrorResponse, "description": "File larger than the allowed size."},
    415: {"model": ErrorResponse, "description": "Unsupported file type."},
    422: {"model": ErrorResponse, "description": "Missing field, empty file, or image that cannot be decoded."},
    503: {"model": ErrorResponse, "description": "Storage or database unavailable; nothing was saved."},
}


def _as_utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)  # SQLite returns naive datetimes


def _image_out(image: CaseImage, storage) -> ImageOut:
    return ImageOut(image_id=image.id, original_filename=image.original_filename,
                    content_type=image.content_type, width=image.width, height=image.height,
                    size_bytes=image.size_bytes, sha256=image.sha256,
                    stored_file_present=storage.exists(image.storage_key), created_at=_as_utc(image.created_at))


def _case_out(case: Case, storage) -> CaseOut:
    return CaseOut(case_id=case.id, status=case.status, created_at=_as_utc(case.created_at),
                   images=[_image_out(i, storage) for i in case.images])


def _get_owned_case(db: Session, case_id: UUID, user: User) -> Case:
    """A case that belongs to someone else is reported as 404, exactly like a case that does not exist,
    so the API never confirms that another user's case ID is real."""
    case = db.get(Case, str(case_id))
    if case is None or case.owner_id != user.id:
        raise AppError(404, "case_not_found", "No case exists with this ID.")
    return case


@router.get("/health", tags=["system"], summary="Liveness and dependency check")
def health(request: Request):
    db_ok = True
    try:
        with request.app.state.session_factory() as session:
            session.execute(text("SELECT 1"))
    except Exception:  # any failure means "not healthy"; details go to the log, not the client
        log.exception("health check: database unreachable")
        db_ok = False
    storage_ok = request.app.state.storage.is_writable()
    body = {"status": "ok" if (db_ok and storage_ok) else "unavailable",
            "database": "ok" if db_ok else "down", "storage": "ok" if storage_ok else "down"}
    return JSONResponse(status_code=200 if (db_ok and storage_ok) else 503, content=body)


@router.post("/api/v1/cases", status_code=201, response_model=CaseOut, tags=["cases"],
             summary="Create an empty case for the logged-in user", responses={**AUTH_DOCS,
             503: {"model": ErrorResponse, "description": "Database unavailable; nothing was saved."}})
def create_case(request: Request, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    case = Case(owner_id=user.id, status="created")
    db.add(case)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        log.exception("database failure while creating a case")
        raise AppError(503, "database_unavailable", "The case could not be saved. Nothing was saved.")
    return _case_out(case, request.app.state.storage)


@router.get("/api/v1/cases", response_model=list[CaseOut], tags=["cases"], responses=AUTH_DOCS,
            summary="List the logged-in user's cases, newest first")
def list_cases(request: Request, limit: int = Query(50, ge=1, le=100), offset: int = Query(0, ge=0),
               db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    cases = db.scalars(select(Case).where(Case.owner_id == user.id).options(selectinload(Case.images))
                       .order_by(Case.created_at.desc()).limit(limit).offset(offset)).all()
    return [_case_out(c, request.app.state.storage) for c in cases]


@router.get("/api/v1/cases/{case_id}", response_model=CaseOut, tags=["cases"],
            responses={**AUTH_DOCS, **CASE_404}, summary="Retrieve one of your cases")
def get_case(case_id: UUID, request: Request, db: Session = Depends(get_db),
             user: User = Depends(get_current_user)):
    return _case_out(_get_owned_case(db, case_id, user), request.app.state.storage)


@router.post("/api/v1/cases/{case_id}/images", status_code=201, response_model=UploadResponse,
             responses=UPLOAD_DOCS, tags=["cases"], summary="Upload an image to one of your cases")
def upload_case_image(case_id: UUID, request: Request,
                      file: UploadFile = File(..., description="JPEG or PNG image"),
                      db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    settings = request.app.state.settings
    storage = request.app.state.storage
    case = _get_owned_case(db, case_id, user)

    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise AppError(415, "unsupported_media_type", "Only image/jpeg and image/png uploads are accepted.")
    data = file.file.read(settings.max_upload_bytes + 1)  # read at most limit+1 bytes, never the whole stream
    try:
        image = validate_image_bytes(data, max_bytes=settings.max_upload_bytes,
                                     min_side_px=settings.min_side_px, max_pixels=settings.max_pixels)
    except ImageRejected as exc:
        raise AppError(exc.status_code, exc.code, exc.message)

    image_id = new_id()
    key = f"cases/{case.id}/{image_id}{image.extension}"
    try:
        storage.save(key, image.data)  # the original bytes, unchanged
    except StorageError:
        log.exception("storage failure while saving an image")
        raise AppError(503, "storage_unavailable", "The image could not be stored. Nothing was saved.")

    try:
        row = CaseImage(id=image_id, case_id=case.id, storage_key=key,
                        original_filename=sanitize_filename(file.filename), content_type=image.content_type,
                        size_bytes=image.size_bytes, width=image.width, height=image.height, sha256=image.sha256)
        case.images.append(row)
        case.status = "uploaded"
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        storage.delete(key)  # do not leave an orphan file behind
        log.exception("database failure while saving an image record")
        raise AppError(503, "database_unavailable", "The image record could not be saved. Nothing was saved.")

    return UploadResponse(case_id=case.id, case_status=case.status, image=_image_out(row, storage))


@router.get("/api/v1/cases/{case_id}/images/{image_id}/content", tags=["cases"],
            responses={200: {"description": "The original image bytes.",
                             "content": {"image/jpeg": {}, "image/png": {}}},
                       **AUTH_DOCS, **CASE_404},
            summary="Download the original image of one of your cases")
def get_image_content(case_id: UUID, image_id: UUID, request: Request, db: Session = Depends(get_db),
                      user: User = Depends(get_current_user)):
    case = _get_owned_case(db, case_id, user)
    image = next((i for i in case.images if i.id == str(image_id)), None)
    if image is None:
        raise AppError(404, "image_not_found", "No image exists with this ID in this case.")
    try:
        data = request.app.state.storage.read(image.storage_key)
    except StorageError:
        log.error("stored file missing for image %s", image.id)
        raise AppError(500, "stored_file_missing", "The image record exists but its file could not be read.")
    return Response(content=data, media_type=image.content_type, headers={"Cache-Control": "private, no-store"})
