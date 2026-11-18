"""AI-powered report generation service for DermAI.

Adheres strictly to the following requirements:
1. Generates structured JSON reports using validated ML prediction results and approved medical context.
2. Uses LLM strictly for constrained natural-language synthesis without independent image diagnosis.
3. Provides robust, deterministic fallback content when LLM is unavailable or fails validation.
4. Explains model outputs in simple language, clarifying confidence scores vs clinical risk.
5. Emphasizes clinical disclaimers, precautions, sun safety, warning signs, and reassurance caution.
6. Includes an interactive Dermatologist Visit Checklist.
"""
from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from typing import Any

from .schemas import (
    ReportChecklist,
    ReportChecklistItem,
    ReportContent,
    ReportExplanation,
    ReportNextSteps,
    ReportPrecautions,
    ReportPredictionItem,
    ReportSummary,
)

log = logging.getLogger("dermai.reports")

# Approved clinical knowledge dictionary for the 6 PAD-UFES-20 disease classes
APPROVED_MEDICAL_KNOWLEDGE: dict[str, dict[str, Any]] = {
    "MEL": {
        "code": "MEL",
        "name": "Melanoma",
        "category": "Malignant Neoplasm",
        "risk_level": "High Priority",
        "plain_explanation": (
            "The deep learning model detected visual and textural patterns most strongly resembling Melanoma. "
            "Melanoma is a serious form of skin cancer that develops in melanocytes (pigment-producing cells). "
            "Because early-stage melanoma has a very high cure rate with timely surgical excision, prompt "
            "professional assessment is paramount."
        ),
        "precautions": [
            "Strictly protect the lesion and surrounding skin from all ultraviolet (UV) radiation and tanning beds.",
            "Do not scratch, pick, rub, or attempt home removal, chemical peels, or over-the-counter remedies.",
            "Keep the area clean, dry, and undisturbed until seen by a healthcare provider.",
            "Perform a full-body skin self-check to identify any other unusual or evolving spots."
        ],
        "recommended_timing": "Urgent: Schedule an in-person dermatological evaluation within 1 to 2 weeks.",
        "action_items": [
            "Contact a board-certified dermatologist immediately to schedule an urgent dermoscopic exam.",
            "Ask whether an excisional biopsy or specialized digital dermoscopy is warranted.",
            "Bring this DermAI report along with any previous photos to track lesion evolution."
        ],
    },
    "BCC": {
        "code": "BCC",
        "name": "Basal Cell Carcinoma",
        "category": "Malignant Neoplasm",
        "risk_level": "High Priority",
        "plain_explanation": (
            "The model detected features most characteristic of Basal Cell Carcinoma (BCC). BCC is the most "
            "common type of skin cancer. It typically grows slowly and rarely spreads to distant organs, but "
            "it requires dermatological treatment to prevent localized tissue invasion."
        ),
        "precautions": [
            "Shield the area from direct sunlight using broad-spectrum SPF 50+ sunscreen and protective clothing.",
            "Avoid irritating or scratching pearly, raised, or crusted spots.",
            "Keep the lesion clean and avoid applying caustic creams or home remedies.",
            "Inspect face, neck, scalp, and arms for similar translucent or pearly papules."
        ],
        "recommended_timing": "High Priority: Schedule a dermatological evaluation within 2 to 3 weeks.",
        "action_items": [
            "Book a consultation with a dermatologist for definitive dermoscopy and biopsy.",
            "Discuss targeted treatment options such as standard surgical excision, Mohs surgery, or cryosurgery.",
            "Establish a routine skin surveillance schedule with your physician."
        ],
    },
    "SCC": {
        "code": "SCC",
        "name": "Squamous Cell Carcinoma",
        "category": "Malignant Neoplasm",
        "risk_level": "High Priority",
        "plain_explanation": (
            "The model observed features consistent with Squamous Cell Carcinoma (SCC). SCC is the second most "
            "common skin cancer, originating in the outer epidermal layers. It often arises on chronically sun-exposed "
            "skin and can grow rapidly or metastasize if left untreated."
        ),
        "precautions": [
            "Maintain strict sun avoidance on the affected area; wear wide-brimmed hats and protective clothing.",
            "Do not pick at scabs, crusted scales, or firm red nodules.",
            "Avoid all self-treatment or harsh chemical scrubs.",
            "Monitor closely for sudden growth, tenderness, or ulceration."
        ],
        "recommended_timing": "High Priority: Schedule an in-person dermatology visit within 1 to 2 weeks.",
        "action_items": [
            "Consult a dermatologist promptly for dermoscopy and a histological biopsy.",
            "Discuss treatment approaches including surgical excision, electrodessication & curettage, or topical therapy.",
            "Have your doctor evaluate adjacent skin for pre-cancerous actinic keratoses."
        ],
    },
    "ACK": {
        "code": "ACK",
        "name": "Actinic Keratosis",
        "category": "Pre-cancerous Keratinocyte Lesion",
        "risk_level": "Moderate Priority",
        "plain_explanation": (
            "The model detected features consistent with Actinic Keratosis (ACK). Actinic keratosis is a rough, "
            "scaly patch caused by cumulative lifetime UV radiation. While benign at onset, it is considered pre-cancerous "
            "because a subset of untreated lesions may evolve into Squamous Cell Carcinoma over time."
        ),
        "precautions": [
            "Apply broad-spectrum SPF 30+ sunscreen daily to all sun-exposed areas, even on cloudy days.",
            "Wear sun-protective hats and sunglasses when outdoors.",
            "Do not scratch, scrape, or peel the sandpaper-textured scabs.",
            "Use gentle, non-irritating skin cleansers and moisturizers."
        ],
        "recommended_timing": "Moderate Priority: Schedule an evaluation with a dermatologist within 4 to 6 weeks.",
        "action_items": [
            "Have a dermatologist evaluate the spot under dermoscopy.",
            "Discuss preventative treatments such as cryotherapy (freezing), topical prescription creams (e.g. 5-FU), or PDT.",
            "Practice monthly self-examination for thickening, redness, or tenderness."
        ],
    },
    "NEV": {
        "code": "NEV",
        "name": "Melanocytic Nevus",
        "category": "Benign Melanocytic Lesion",
        "risk_level": "Low Priority",
        "plain_explanation": (
            "The model identified regular pigment and textural patterns characteristic of a Melanocytic Nevus (common mole). "
            "A nevus is a benign collection of melanocytes. The vast majority of moles remain stable and harmless throughout life "
            "and do not require medical intervention."
        ),
        "precautions": [
            "Apply daily sunscreen to prevent UV-induced pigmentary changes or cellular atypia.",
            "Avoid mechanical friction from tight collars, waistbands, or jewelry.",
            "Take periodic clear baseline photos to track appearance over time.",
            "Conduct monthly self-checks using the ABCDE criteria."
        ],
        "recommended_timing": "Low Priority: Include this mole during your routine annual skin examination.",
        "action_items": [
            "Continue periodic self-observation for changes in size, shape, or color.",
            "Mention the spot at your next routine physical or dermatology check-up.",
            "No urgent intervention is necessary unless new symptoms or changes appear."
        ],
    },
    "SEK": {
        "code": "SEK",
        "name": "Seborrheic Keratosis",
        "category": "Benign Epidermal Tumor",
        "risk_level": "Low Priority",
        "plain_explanation": (
            "The model detected features most consistent with Seborrheic Keratosis (SEK) / Benign Keratosis. Seborrheic keratoses are very common, "
            "benign skin growths that often appear waxy, scaly, or 'stuck-on'. They have no malignant potential and are not contagious."
        ),
        "precautions": [
            "Reassurance: This is a harmless growth that does not turn into skin cancer.",
            "Avoid picking, scratching, or rubbing the growth if it feels rough or raised.",
            "Clean gently without harsh abrasives.",
            "Seek medical review only if the spot becomes repeatedly caught on clothing or inflamed."
        ],
        "recommended_timing": "Low Priority: Routine monitoring; clinical removal is elective only.",
        "action_items": [
            "Confirm the diagnosis with a healthcare provider during your next routine visit.",
            "Discuss elective removal options (e.g. cryosurgery or curettage) if the growth causes physical irritation.",
            "Continue normal sun-protection habits for overall skin health."
        ],
    },
    "BKL": {
        "code": "BKL",
        "name": "Benign Keratosis",
        "category": "Benign Epidermal Lesion",
        "risk_level": "Low Priority",
        "plain_explanation": (
            "The model identified features typical of a Benign Keratosis (including seborrheic keratosis and solar lentigines). "
            "These are harmless non-cancerous pigmentations associated with sun exposure and natural skin aging."
        ),
        "precautions": [
            "Reassurance: Benign keratoses are non-malignant and do not transform into melanoma.",
            "Avoid scratching or peeling crusty patches to prevent secondary infection.",
            "Apply daily sunscreen to reduce formation of new solar lentigines."
        ],
        "recommended_timing": "Low Priority: Elective review during annual routine dermatology checkups.",
        "action_items": [
            "Mention the spot at your next regular skin screening.",
            "Consider removal only if inflamed, itchy, or cosmetically desired."
        ],
    },
    "DF": {
        "code": "DF",
        "name": "Dermatofibroma",
        "category": "Benign Fibrohistiocytic Nodule",
        "risk_level": "Low Priority",
        "plain_explanation": (
            "The model detected visual characteristics consistent with a Dermatofibroma. Dermatofibromas are common, "
            "firm, button-like benign dermal nodules that often appear on the legs or arms, sometimes after a minor bug bite or scratch. "
            "They frequently display a classic 'dimple sign' when gently pinched from the sides."
        ),
        "precautions": [
            "Reassurance: Dermatofibromas are benign and do not metastasize or become cancerous.",
            "Avoid repeated trauma or shaving over the raised surface.",
            "Monitor periodically for unusual changes in pigmentation or sudden rapid growth."
        ],
        "recommended_timing": "Low Priority: Routine clinical observation; no treatment is medically required.",
        "action_items": [
            "Have a doctor confirm the benign finding during your next routine medical visit.",
            "Excision is rarely needed unless the nodule causes pain, irritation, or bleeding."
        ],
    },
    "VASC": {
        "code": "VASC",
        "name": "Vascular Lesion",
        "category": "Benign Vascular Proliferation",
        "risk_level": "Low Priority",
        "plain_explanation": (
            "The model observed features typical of a benign Vascular Lesion (such as a cherry angioma, venous lake, or pyogenic granuloma). "
            "These lesions represent localized collections of blood vessels in the upper dermis and typically appear bright red, purple, or deep blue."
        ),
        "precautions": [
            "Avoid picking, scratching, or puncturing the lesion, as vascular tissue can bleed easily.",
            "Keep the area clean and apply gentle pressure with a clean gauze if minor bleeding occurs.",
            "Avoid harsh physical scrubs on the vascular spot."
        ],
        "recommended_timing": "Low to Moderate Priority: Consult a doctor if the lesion bleeds recurrently, ulcerates, or grows rapidly.",
        "action_items": [
            "Have a dermatologist evaluate the lesion with dermoscopy to confirm vascular lacunae.",
            "Discuss elective laser or electrocautery treatment if cosmetic removal is desired or bleeding occurs."
        ],
    },
    "UNKNOWN": {
        "code": "UNKNOWN",
        "name": "Dermatological Finding",
        "category": "Unclassified Lesion",
        "risk_level": "Moderate Priority",
        "plain_explanation": (
            "The deep learning model processed the visual features of your skin photo, but patterns did not match "
            "a single class with decisive probability. A clinical dermoscopy examination by a dermatologist is recommended "
            "to establish an accurate assessment."
        ),
        "precautions": [
            "Protect the lesion from sun exposure with broad-spectrum SPF 30+ sunscreen.",
            "Do not apply unverified home remedies, acids, or attempting self-excision.",
            "Observe for changes in size, border symmetry, or sensation."
        ],
        "recommended_timing": "Moderate Priority: Consult a healthcare professional for an in-person physical examination.",
        "action_items": [
            "Schedule an evaluation with a certified dermatologist.",
            "Bring this report and photo records to assist the clinical review."
        ],
    },
}

COMMON_WARNING_SIGNS = [
    "Rapid change in lesion diameter, outline, or elevation over weeks or months.",
    "Spontaneous bleeding, oozing, crusting, or failure to heal within 3–4 weeks.",
    "New or worsening local symptoms: persistent itching, stinging, or tenderness.",
    "Asymmetric borders, notched margins, or varied shades of brown, black, red, or white.",
    "The 'Ugly Duckling' sign: A lesion that looks, feels, or evolves distinctly differently from all your other moles."
]

MANDATORY_DISCLAIMER = (
    "AI Screening Disclaimer: This report is generated by DermAI for patient educational awareness and clinical triage "
    "assistance. It is NOT a confirmed medical diagnosis, biopsy pathology report, or treatment prescription. Machine learning "
    "models can make errors. Always consult a qualified board-certified dermatologist for in-person dermoscopy and medical decision-making."
)

REASSURANCE_WARNING = (
    "Important Reassurance Caution: Even when a benign condition (such as Melanocytic Nevus or Seborrheic Keratosis) ranks "
    "as the primary prediction, this must NEVER be taken as a guarantee that the lesion is harmless. AI models analyze surface "
    "photographs and cannot rule out subtle malignant changes. If you observe warning signs or noticeable changes, seek professional care."
)

SUN_PROTECTION_GUIDE = (
    "Daily UV Protection Guidance: Ultraviolet (UV) radiation from sunlight is the primary preventable environmental trigger for skin "
    "cell mutations, premature skin aging, and skin cancer development. Apply broad-spectrum water-resistant sunscreen with SPF 30 or higher "
    "every morning, reapply every 2 hours during outdoor exposure, seek shade during peak UV hours (10:00 AM – 4:00 PM), and wear UV-protective "
    "clothing, wide-brimmed hats, and sunglasses."
)

SAFETY_TREATMENT_GUIDANCE = (
    "Medical Safety Notice: Never attempt self-treatment using over-the-counter lesion removers, wart acids, caustic herbal pastes, "
    "or unprescribed topical products. Improper intervention can cause severe scarring, secondary infection, and obscure diagnostic features. "
    "This report strictly provides educational guidance and does not prescribe medications or surgical procedures."
)

DEFAULT_CHECKLIST_QUESTIONS = [
    {
        "id": "duration",
        "question": "When was this skin lesion or spot first noticed?",
        "hint": "Note the approximate timeframe: weeks, months, or years ago.",
        "answered": False,
        "answer_notes": ""
    },
    {
        "id": "changes",
        "question": "Has its appearance changed recently in size, shape, borders, or color?",
        "hint": "Note any recent darkening, spreading edges, elevation, or loss of symmetry.",
        "answered": False,
        "answer_notes": ""
    },
    {
        "id": "symptoms",
        "question": "Is there any itching, tenderness, spontaneous bleeding, or crusting?",
        "hint": "Specify if bleeding occurs spontaneously or only when bumped, and if itching is constant.",
        "answered": False,
        "answer_notes": ""
    },
    {
        "id": "prior_history",
        "question": "Do you have personal or family history of skin cancer, or other atypical moles?",
        "hint": "Mention any previous skin biopsies, melanoma history in relatives, or severe sunburns.",
        "answered": False,
        "answer_notes": ""
    }
]


def _format_confidence_meaning(confidence: float, primary_class_name: str) -> str:
    """Explains what the confidence score actually represents in simple, responsible language."""
    pct = round(confidence * 100, 1)
    return (
        f"The model calculated a {pct}% statistical confidence for {primary_class_name}. "
        "This percentage measures the degree of similarity between the neural activation patterns extracted from your "
        "image and the feature representations learned from the PAD-UFES-20 training dataset. "
        "It reflects the model's classification certainty among its learned classes—it is NOT a clinical probability of cancer, "
        "nor does a lower score guarantee safety or a higher score replace a laboratory biopsy."
    )


def generate_rule_based_report(
    case_id: str,
    prediction_dict: dict[str, Any],
    scan_date_str: str | None = None,
    user_notes: str | None = None,
    custom_checklist: list[dict[str, Any]] | None = None,
) -> ReportContent:
    """Generates a structured clinical report using validated ML results and approved medical knowledge."""
    pred_class = (prediction_dict.get("predicted_class") or "UNKNOWN").upper()
    confidence = float(prediction_dict.get("confidence") or 0.0)
    top_preds_raw = prediction_dict.get("top_predictions") or []

    # Map knowledge
    info = APPROVED_MEDICAL_KNOWLEDGE.get(pred_class) or APPROVED_MEDICAL_KNOWLEDGE["UNKNOWN"]
    primary_name = info["name"]
    risk_level = info["risk_level"]

    # Format Top 3 predictions
    top_predictions: list[ReportPredictionItem] = []
    for item in top_preds_raw[:3]:
        c_code = (item.get("class_name") or "").upper()
        item_info = APPROVED_MEDICAL_KNOWLEDGE.get(c_code) or {}
        c_name = item_info.get("name", item.get("class_name", c_code))
        score = float(item.get("score") or 0.0)
        top_predictions.append(
            ReportPredictionItem(
                class_code=c_code,
                class_name=c_name,
                confidence=round(score, 4),
                confidence_percentage=f"{round(score * 100, 1)}%",
            )
        )

    # Format Analysis ID & Date
    analysis_id = f"DA-{case_id[:8].upper()}"
    if not scan_date_str:
        scan_date_str = datetime.now(timezone.utc).strftime("%b %d, %Y • %I:%M %p UTC")

    # Build Summary
    summary = ReportSummary(
        scan_date=scan_date_str,
        analysis_id=analysis_id,
        primary_condition=primary_name,
        primary_condition_code=pred_class,
        risk_level=risk_level,
        top_predictions=top_predictions,
    )

    # Build Explanation
    explanation = ReportExplanation(
        plain_language_summary=info["plain_explanation"],
        confidence_meaning=_format_confidence_meaning(confidence, primary_name),
        disclaimer=MANDATORY_DISCLAIMER,
    )

    # Build Precautions
    precautions = ReportPrecautions(
        general_precautions=list(info["precautions"]),
        sun_protection=SUN_PROTECTION_GUIDE,
        safety_guidance=SAFETY_TREATMENT_GUIDANCE,
    )

    # Build Next Steps
    next_steps = ReportNextSteps(
        recommended_timing=info["recommended_timing"],
        action_items=list(info["action_items"]),
        warning_signs=COMMON_WARNING_SIGNS,
        reassurance_warning=REASSURANCE_WARNING,
    )

    # Build Checklist
    checklist_items: list[ReportChecklistItem] = []
    questions_source = custom_checklist or DEFAULT_CHECKLIST_QUESTIONS
    for q in questions_source:
        checklist_items.append(
            ReportChecklistItem(
                id=q.get("id", "q"),
                question=q.get("question", ""),
                hint=q.get("hint", ""),
                answered=bool(q.get("answered", False)),
                answer_notes=str(q.get("answer_notes", "")),
            )
        )

    checklist = ReportChecklist(
        title="Dermatologist Visit Checklist & Patient Observations",
        items=checklist_items,
    )

    return ReportContent(
        case_id=case_id,
        prediction_id=prediction_dict.get("prediction_id"),
        summary=summary,
        explanation=explanation,
        precautions=precautions,
        next_steps=next_steps,
        checklist=checklist,
        user_notes=user_notes,
        source="clinical_rules_engine",
        generated_at=datetime.now(timezone.utc).isoformat(),
    )


def generate_constrained_report(
    case_id: str,
    prediction_dict: dict[str, Any],
    scan_date_str: str | None = None,
    user_notes: str | None = None,
    custom_checklist: list[dict[str, Any]] | None = None,
    llm_client: Any = None,
) -> ReportContent:
    """Generates structured report with optional LLM constrained formatting and guaranteed fallback."""
    # Start with deterministic clinical knowledge base
    fallback_report = generate_rule_based_report(
        case_id=case_id,
        prediction_dict=prediction_dict,
        scan_date_str=scan_date_str,
        user_notes=user_notes,
        custom_checklist=custom_checklist,
    )

    # If an LLM client or service is configured, attempt constrained synthesis
    if llm_client is not None:
        try:
            # We never pass image bytes to LLM; only validated prediction results and approved medical context
            prompt_context = {
                "task": "Format patient educational skin report strictly adhering to provided schema.",
                "rules": [
                    "Do NOT provide a diagnosis.",
                    "Do NOT prescribe medication or treatment.",
                    "Do NOT fabricate medical facts or patient history.",
                    "Must include mandatory disclaimer and reassurance warning.",
                    "Explain confidence percentage as statistical model agreement, not clinical certainty."
                ],
                "ml_results": fallback_report.summary.model_dump(),
                "approved_context": {
                    "condition": fallback_report.summary.primary_condition,
                    "explanation": fallback_report.explanation.plain_language_summary,
                    "precautions": fallback_report.precautions.general_precautions,
                    "action_items": fallback_report.next_steps.action_items,
                    "warning_signs": fallback_report.next_steps.warning_signs
                }
            }

            response_json = llm_client.generate_json(prompt_context)
            if response_json and isinstance(response_json, dict):
                # Validate that all required schemas are intact
                validated = ReportContent.model_validate(response_json)
                validated.source = "llm_constrained"
                return validated
        except Exception as exc:
            log.warning("LLM constrained generation failed or timed out; safely using clinical rules fallback: %s", exc)

    return fallback_report
