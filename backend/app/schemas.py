"""Request and response models: this file IS the API contract (it feeds the /docs page)."""
import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterRequest(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def _check_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not _EMAIL_RE.match(value):
            raise ValueError("must be a valid e-mail address")
        return value

    model_config = ConfigDict(json_schema_extra={"examples": [
        {"email": "user@example.com", "password": "a-long-passphrase"}]})


class UserOut(BaseModel):
    user_id: str
    email: str
    role: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class ImageOut(BaseModel):
    image_id: str
    original_filename: str | None
    content_type: str
    width: int
    height: int
    size_bytes: int
    sha256: str
    stored_file_present: bool  # True if the file exists in storage right now
    created_at: datetime


class CaseOut(BaseModel):
    case_id: str
    status: str  # created | uploaded | processing | completed | failed
    created_at: datetime
    images: list[ImageOut]


class UploadResponse(BaseModel):
    case_id: str
    case_status: str
    image: ImageOut
    message: str = "Image stored. No analysis has been run."

    model_config = ConfigDict(json_schema_extra={"examples": [{
        "case_id": "3f2b8c1e-5d4a-4b7e-9a10-2c6d8e0f1a23", "case_status": "uploaded",
        "image": {"image_id": "9b1d4e7a-0c3f-4a52-8e61-7d2f5a9c3b04", "original_filename": "arm_photo.jpg",
                  "content_type": "image/jpeg", "width": 3000, "height": 4000, "size_bytes": 2480113,
                  "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                  "stored_file_present": True, "created_at": "2026-10-17T10:30:00Z"},
        "message": "Image stored. No analysis has been run."}]})


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: list[dict] | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail

    model_config = ConfigDict(json_schema_extra={"examples": [{
        "error": {"code": "corrupted_image", "message": "The image file is corrupted or incomplete."}}]})
