"""All tunable settings live here, read from environment variables with safe defaults.
Secrets are never written in source code."""
import logging
import os
import secrets
from dataclasses import dataclass, replace
from pathlib import Path

from .image_quality import QualityConfig

log = logging.getLogger("dermai")
BASE_DIR = Path(__file__).resolve().parent.parent  # the backend/ folder


@dataclass(frozen=True)
class Settings:
    database_url: str
    storage_dir: Path
    max_upload_bytes: int
    min_side_px: int
    max_pixels: int
    secret_key: str
    token_minutes: int = 60
    cors_origins: tuple = ()
    quality: QualityConfig = QualityConfig()   # decision thresholds (DERMAI_QUALITY_* environment variables)
    # What an upload of a POOR_QUALITY image does: "reject_poor" = refuse it (422, nothing stored, the user is asked
    # to recapture); "flag_only" = store it but mark it, and report recapture_recommended = true.
    quality_policy: str = "reject_poor"
    checkpoint_path: Path = BASE_DIR.parent / "runs" / "m1_mobilenetv3_class_weighted" / "best.pt"

    def effective_quality(self) -> QualityConfig:
        """The file limits always come from the upload settings above, so there is one source of truth."""
        return replace(self.quality, max_bytes=self.max_upload_bytes, max_pixels=self.max_pixels,
                       min_side_px=self.min_side_px)


def get_settings() -> Settings:
    secret = os.getenv("DERMAI_SECRET_KEY", "")
    if len(secret) < 32:
        if secret:
            log.warning("DERMAI_SECRET_KEY is shorter than 32 characters; ignoring it.")
        # Safe fallback for development: a random key. Login tokens stop working when the server restarts.
        secret = secrets.token_urlsafe(48)
        log.warning("No usable DERMAI_SECRET_KEY set: using a random key for this run only.")
    origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    quality_policy = os.getenv("DERMAI_QUALITY_POLICY", "reject_poor").strip().lower()
    if quality_policy not in ("reject_poor", "flag_only"):
        raise RuntimeError("DERMAI_QUALITY_POLICY must be 'reject_poor' or 'flag_only'")
    return Settings(
        # Development default is a local SQLite file. For PostgreSQL set e.g.
        # DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/dermai
        database_url=os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'dermai_dev.db').as_posix()}"),
        storage_dir=Path(os.getenv("STORAGE_DIR", str(BASE_DIR / "storage"))),
        max_upload_bytes=int(os.getenv("MAX_UPLOAD_MB", "10")) * 1024 * 1024,
        # PROVISIONAL: 224 px is a common CNN input size; revisit when the model is chosen.
        min_side_px=int(os.getenv("MIN_IMAGE_SIDE_PX", "224")),
        max_pixels=int(os.getenv("MAX_IMAGE_MEGAPIXELS", "50")) * 1_000_000,
        secret_key=secret,
        token_minutes=int(os.getenv("ACCESS_TOKEN_MINUTES", "60")),
        cors_origins=tuple(o.strip() for o in origins.split(",") if o.strip()),
        quality=QualityConfig.from_env(),
        quality_policy=quality_policy,
        checkpoint_path=Path(os.getenv("DERMAI_CHECKPOINT_PATH", str(BASE_DIR.parent / "runs" / "m1_mobilenetv3_class_weighted" / "best.pt"))),
    )
