"""Tests for AI-powered report generation and saved reports endpoints."""
from tests.conftest import create_case, make_image, upload


def test_generate_report_without_prediction_returns_400(client, alice):
    case_id = create_case(client, alice)
    res = client.post(f"/api/v1/cases/{case_id}/reports/generate", headers=alice)
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "no_prediction_found"


def test_generate_and_save_report_flow(client, alice):
    # 1. Create a case and upload image
    case_id = create_case(client, alice)
    image_bytes = make_image(size=(300, 300))
    up_res = upload(client, alice, case_id, image_bytes)
    assert up_res.status_code == 201
    image_id = up_res.json()["image"]["image_id"]

    # 2. Analyze image
    analyze_res = client.post(
        f"/api/v1/cases/{case_id}/images/{image_id}/analyze?top_n=3",
        headers=alice
    )
    assert analyze_res.status_code == 200

    # 3. Generate AI report
    rep_res = client.post(f"/api/v1/cases/{case_id}/reports/generate", headers=alice)
    assert rep_res.status_code == 200
    rep = rep_res.json()

    assert rep["case_id"] == case_id
    assert "summary" in rep
    assert "explanation" in rep
    assert "precautions" in rep
    assert "next_steps" in rep
    assert "checklist" in rep

    # Verify Analysis Summary requirements
    summary = rep["summary"]
    assert "scan_date" in summary
    assert "analysis_id" in summary
    assert "primary_condition" in summary
    assert len(summary["top_predictions"]) <= 3

    # Verify AI Explanation requirements
    explanation = rep["explanation"]
    assert "plain_language_summary" in explanation
    assert "confidence_meaning" in explanation
    assert "disclaimer" in explanation
    assert "not a confirmed medical diagnosis" in explanation["disclaimer"].lower() or "not" in explanation["disclaimer"].lower()

    # Verify Precautions
    precautions = rep["precautions"]
    assert len(precautions["general_precautions"]) > 0
    assert "sun_protection" in precautions
    assert "safety_guidance" in precautions

    # Verify Next Steps & Reassurance Warning
    next_steps = rep["next_steps"]
    assert "recommended_timing" in next_steps
    assert len(next_steps["warning_signs"]) > 0
    assert "reassurance_warning" in next_steps
    assert "never" in next_steps["reassurance_warning"].lower()

    # Verify Dermatologist Visit Checklist
    checklist = rep["checklist"]
    assert len(checklist["items"]) >= 4
    item_ids = [it["id"] for it in checklist["items"]]
    assert "duration" in item_ids
    assert "changes" in item_ids
    assert "symptoms" in item_ids
    assert "prior_history" in item_ids

    # 4. Save report
    save_payload = {
        "prediction_id": rep.get("prediction_id"),
        "title": f"DermAI Report - {summary['primary_condition']}",
        "summary": summary,
        "explanation": explanation,
        "precautions": precautions,
        "next_steps": next_steps,
        "checklist": checklist,
        "user_notes": "Noticed minor itching during sunny outdoor hike.",
        "source": rep.get("source", "clinical_rules_engine"),
    }
    save_res = client.post(f"/api/v1/cases/{case_id}/reports", json=save_payload, headers=alice)
    assert save_res.status_code == 201
    saved = save_res.json()
    report_id = saved["id"]
    assert saved["case_id"] == case_id
    assert saved["user_notes"] == "Noticed minor itching during sunny outdoor hike."

    # 5. List case reports
    list_case_res = client.get(f"/api/v1/cases/{case_id}/reports", headers=alice)
    assert list_case_res.status_code == 200
    assert len(list_case_res.json()) >= 1

    # 6. List user reports (across all cases)
    list_user_res = client.get("/api/v1/reports", headers=alice)
    assert list_user_res.status_code == 200
    assert any(r["id"] == report_id for r in list_user_res.json())

    # 7. Get specific report
    get_res = client.get(f"/api/v1/reports/{report_id}", headers=alice)
    assert get_res.status_code == 200
    assert get_res.json()["id"] == report_id

    # 8. Delete report
    del_res = client.delete(f"/api/v1/reports/{report_id}", headers=alice)
    assert del_res.status_code == 200
    assert del_res.json()["message"] == "Report deleted successfully"

    # Confirm 404 after deletion
    get_del_res = client.get(f"/api/v1/reports/{report_id}", headers=alice)
    assert get_del_res.status_code == 404
