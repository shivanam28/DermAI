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


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    user_id: str
    email: str
    role: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class QualityIssueOut(BaseModel):
    code: str
    severity: str                      # "serious" or "minor"
    message: str
    value: float | int | str | None = None
    threshold: float | int | None = None


class QualityRulesOut(BaseModel):
    version: str
    thresholds_calibrated: bool
    thresholds: dict


class QualityOut(BaseModel):
    """Technical image quality. It says nothing about the skin and never contains a prediction."""
    status: str                        # good_quality | acceptable_quality | poor_quality | invalid
    valid: bool
    analysis_allowed: bool             # false: do not continue to analysis with this image
    recapture_recommended: bool        # true: ask the user to retake or replace the photo
    issues: list[QualityIssueOut]
    measurements: dict
    message: str                       # actionable text for the user
    advice: list[str]
    rules: QualityRulesOut
    limitations: list[str]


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
    quality: QualityOut | None = None  # null for images uploaded before quality checks existed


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
    recapture_recommended: bool = False  # true if the stored image is poor quality (policy flag_only)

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


class TopPredictionOut(BaseModel):
    class_name: str
    score: float


class RiskTriageOut(BaseModel):
    tier: str
    urgency: str
    clinical_category: str
    recommended_action: str


class ModelMetaOut(BaseModel):
    architecture: str
    version: str
    trained_for_epochs_best: int | str | None = None


class PredictionOut(BaseModel):
    prediction_id: str
    image_id: str
    predicted_class: str
    confidence: float
    top_predictions: list[TopPredictionOut]
    all_probabilities: dict[str, float] | None = None
    risk_triage: RiskTriageOut | None = None
    quality_label: str | None = None
    model: ModelMetaOut | None = None
    has_heatmap: bool = False
    created_at: datetime
    disclaimer: str = "AI preliminary screening output. Not an autonomous clinical diagnosis."


class AnalysisResponse(BaseModel):
    case_id: str
    case_status: str
    image_id: str
    prediction: PredictionOut
    heatmap_url: str | None = None
    message: str = "Analysis completed successfully."


# ============================================================================
# AI-Powered Report Generation Schemas
# ============================================================================

class ReportPredictionItem(BaseModel):
    class_code: str
    class_name: str
    confidence: float
    confidence_percentage: str


class ReportSummary(BaseModel):
    scan_date: str
    analysis_id: str
    primary_condition: str
    primary_condition_code: str
    risk_level: str
    top_predictions: list[ReportPredictionItem]


class ReportExplanation(BaseModel):
    plain_language_summary: str
    confidence_meaning: str
    disclaimer: str


class ReportPrecautions(BaseModel):
    general_precautions: list[str]
    sun_protection: str
    safety_guidance: str


class ReportNextSteps(BaseModel):
    recommended_timing: str
    action_items: list[str]
    warning_signs: list[str]
    reassurance_warning: str


class ReportChecklistItem(BaseModel):
    id: str
    question: str
    hint: str
    answered: bool = False
    answer_notes: str = ""


class ReportChecklist(BaseModel):
    title: str = "Dermatologist Visit Checklist & Patient Observations"
    items: list[ReportChecklistItem]


class ReportContent(BaseModel):
    case_id: str
    prediction_id: str | None = None
    summary: ReportSummary
    explanation: ReportExplanation
    precautions: ReportPrecautions
    next_steps: ReportNextSteps
    checklist: ReportChecklist
    user_notes: str | None = None
    source: str = "clinical_rules_engine"
    generated_at: str


class SaveReportRequest(BaseModel):
    prediction_id: str | None = None
    title: str | None = None
    summary: ReportSummary
    explanation: ReportExplanation
    precautions: ReportPrecautions
    next_steps: ReportNextSteps
    checklist: ReportChecklist
    user_notes: str | None = None
    source: str = "clinical_rules_engine"


class ReportOut(BaseModel):
    id: str
    case_id: str
    user_id: str
    prediction_id: str | None = None
    title: str
    summary: ReportSummary
    explanation: ReportExplanation
    precautions: ReportPrecautions
    next_steps: ReportNextSteps
    checklist: ReportChecklist
    user_notes: str | None = None
    source: str
    created_at: datetime


