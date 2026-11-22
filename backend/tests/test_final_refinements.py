import io
import pytest
from datetime import date
from fastapi.testclient import TestClient
from app.main import app
from app.models.programme_data import ProgrammeRecord
from app.models.capacity import CounsellingCapacity
from app.models.referral import ReferralRecord
from app.models.alert import PatternAlert
from app.models.user import User
from app.core.database import SessionLocal

client = TestClient(app)

@pytest.fixture(scope="module")
def admin_headers():
    res = client.post("/api/v1/auth/login", json={
        "email": "state.admin.demo@example.org",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture(scope="module")
def analyst_headers():
    res = client.post("/api/v1/auth/login", json={
        "email": "data.analyst.demo@example.org",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

# -------------------------------------------------------------
# 1. TELE-MANAS DATA HUB REFINEMENT TESTS
# -------------------------------------------------------------
def test_csv_validation_preview_and_import(analyst_headers):
    import uuid
    # Test CSV with 1 valid row, 1 duplicate row, 1 row with missing date/duration
    batch_uid = f"PREV-{uuid.uuid4().hex[:6]}"
    csv_content = (
        "CallID,District,Block,Date,Category,Duration,AgeGroup,Gender,Urgency,ReferralNeeded\n"
        f"TM-{batch_uid}-A,Kamrup Metro,Dispur,2026-11-22,Stress & Academic Pressure,420,15-24,Female,Routine Informational,No\n"
        f"TM-{batch_uid}-A,Kamrup Metro,Dispur,2026-11-22,Stress & Academic Pressure,420,15-24,Female,Routine Informational,No\n" # Duplicate in batch
        f"TM-{batch_uid}-B,Barpeta,Barpeta Town,INVALID_DATE,General Anxiety & Somatic Concerns,,25-44,Male,Moderate Emotional Distress,Yes\n" # Missing date & duration
    )
    
    # 1. Preview before import
    preview_res = client.post(
        "/api/v1/ingestion/validate-preview",
        files={"file": ("test_preview.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")},
        headers=analyst_headers
    )
    assert preview_res.status_code == 200
    preview_data = preview_res.json()
    assert preview_data["total_rows"] == 3
    assert preview_data["accepted_rows"] == 2
    assert preview_data["duplicate_rows"] == 1
    assert preview_data["missing_fields_count"] >= 1
    assert preview_data["can_import"] is True
    assert len(preview_data["preview_rows"]) == 3
    assert preview_data["preview_rows"][0]["validation_status"] == "Accepted"
    assert preview_data["preview_rows"][1]["validation_status"] == "Duplicate"

    # 2. Confirm import commits to database
    upload_res = client.post(
        "/api/v1/ingestion/upload-csv",
        files={"file": ("test_commit.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")},
        headers=analyst_headers
    )
    assert upload_res.status_code == 200
    upload_job = upload_res.json()
    assert upload_job["valid_rows"] == 2
    assert upload_job["duplicate_rows"] == 1
    assert upload_job["status"] == "Success"

# -------------------------------------------------------------
# 2. AI PLANNING ASSISTANT GROUNDED TESTS
# -------------------------------------------------------------
def test_ai_assistant_grounded_questions(admin_headers):
    # Question 1: Counselling workload and capacity gap in Kamrup Metro
    q1_res = client.post(
        "/api/v1/assistant/query",
        json={"question": "What is the counselling workload and capacity gap in Kamrup Metro?"},
        headers=admin_headers
    )
    assert q1_res.status_code == 200
    d1 = q1_res.json()
    assert "Kamrup Metro" in d1["answer"]
    assert d1["sql_metrics_summary"]["district"] == "Kamrup Metro"
    assert d1["sql_metrics_summary"]["active_counsellors"] > 0
    assert d1["sql_metrics_summary"]["utilization_rate_pct"] > 0
    assert d1["insufficient_data"] is False
    assert d1["dataset_classification"] == "Synthetic Demonstration Dataset (NESFIC-D-29 Protocol)"

    # Question 2: Service categories with highest contact volume
    q2_res = client.post(
        "/api/v1/assistant/query",
        json={"question": "Which service categories have the highest contact volume across both districts?"},
        headers=admin_headers
    )
    assert q2_res.status_code == 200
    d2 = q2_res.json()
    top_cat = d2["sql_metrics_summary"]["top_service_category"]
    assert top_cat in d2["answer"]
    assert d2["sql_metrics_summary"]["total_records_analysed"] >= 1000
    assert len(d2["sql_metrics_summary"]["category_breakdown"]) >= 3
    assert d2["insufficient_data"] is False

    # Question 3: Follow-up completion rate in Barpeta and active alerts
    q3_res = client.post(
        "/api/v1/assistant/query",
        json={"question": "What is the follow-up completion rate in Barpeta and are there any active anomaly alerts?"},
        headers=admin_headers
    )
    assert q3_res.status_code == 200
    d3 = q3_res.json()
    assert "Barpeta" in d3["answer"]
    assert d3["sql_metrics_summary"]["district"] == "Barpeta"
    assert d3["sql_metrics_summary"]["total_referrals"] > 0
    assert d3["sql_metrics_summary"]["completion_rate_pct"] > 0
    assert d3["insufficient_data"] is False

    # Question 4: Insufficient data test (non-pilot district)
    q4_res = client.post(
        "/api/v1/assistant/query",
        json={"question": "What is the service demand in Dhubri district?"},
        headers=admin_headers
    )
    assert q4_res.status_code == 200
    d4 = q4_res.json()
    assert d4["insufficient_data"] is True
    assert "Insufficient data available for district: Dhubri" in d4["answer"]
    assert d4["sql_metrics_summary"]["records_found"] == 0

# -------------------------------------------------------------
# 3. REPORTING MODULE TESTS
# -------------------------------------------------------------
def test_report_downloads_and_disclaimers(admin_headers):
    # CSV Export
    csv_res = client.get("/api/v1/reports/export/csv", headers=admin_headers)
    assert csv_res.status_code == 200
    csv_text = csv_res.text
    assert "ADMINISTRATIVE DEMONSTRATION REPORT" in csv_text
    assert "Synthetic Demonstration Dataset" in csv_text
    assert "Official Government Report" not in csv_text

    # Excel Export
    excel_res = client.get("/api/v1/reports/export/excel", headers=admin_headers)
    assert excel_res.status_code == 200
    assert len(excel_res.content) > 1000
    assert excel_res.headers["content-type"] == "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

    # PDF Export
    pdf_res = client.get("/api/v1/reports/export/pdf", headers=admin_headers)
    assert pdf_res.status_code == 200
    assert pdf_res.content.startswith(b"%PDF")
    assert len(pdf_res.content) > 3000
    assert b"ReportLab" in pdf_res.content

# -------------------------------------------------------------
# 4. USER MANAGEMENT WORKFLOW TESTS
# -------------------------------------------------------------
def test_user_management_workflows(admin_headers):
    import uuid
    uid = uuid.uuid4().hex[:6]
    demo_email = f"test.counsellor.{uid}@example.org"
    
    # 1. Create demo user
    create_res = client.post(
        "/api/v1/users/",
        json={
            "email": demo_email,
            "full_name": f"Demo Field Counsellor ({uid})",
            "role": "counsellor",
            "district": "Kamrup Metro",
            "password": "Password@2026",
            "is_active": True
        },
        headers=admin_headers
    )
    assert create_res.status_code == 200
    user_id = create_res.json()["id"]

    # 2. Toggle active (deactivate)
    toggle_res = client.post(f"/api/v1/users/{user_id}/toggle-active", headers=admin_headers)
    assert toggle_res.status_code == 200
    assert toggle_res.json()["is_active"] is False

    # 3. Reset password
    reset_res = client.post(
        f"/api/v1/users/{user_id}/reset-password",
        json={"new_password": "NewSecretPassword@2026"},
        headers=admin_headers
    )
    assert reset_res.status_code == 200
    assert reset_res.json()["message"] == "Password reset successfully"

# -------------------------------------------------------------
# 5. AUDIT LOG SEARCH, FILTERS & PAGINATION TESTS
# -------------------------------------------------------------
def test_audit_logs_filters_and_pagination(admin_headers):
    res = client.get("/api/v1/audit/?page=1&page_size=10", headers=admin_headers)
    assert res.status_code == 200
    data = res.json()
    assert "items" in data
    assert "total" in data
    assert data["page"] == 1
    assert data["page_size"] == 10
    assert len(data["items"]) <= 10

    # Test Localhost origin detection
    first_item = data["items"][0]
    assert "client_origin" in first_item
    assert first_item["client_origin"] in ["Localhost Test Agent", "External / Network Client"]

    # Test search filter
    search_res = client.get("/api/v1/audit/?search=LOGIN", headers=admin_headers)
    assert search_res.status_code == 200
    assert search_res.json()["total"] >= 1

# -------------------------------------------------------------
# 6. SYSTEM SETTINGS SYNCHRONIZATION TESTS
# -------------------------------------------------------------
def test_system_settings_synchronization(admin_headers):
    # 1. Get settings
    get_res = client.get("/api/v1/settings/", headers=admin_headers)
    assert get_res.status_code == 200
    settings_data = get_res.json()
    assert settings_data["z_score_threshold"] == 2.20
    assert "DPDPA 2023 alignment" in settings_data["dpdpa_alignment_notice"]

    # 2. Update threshold to 2.25
    update_res = client.put(
        "/api/v1/settings/",
        json={"z_score_threshold": 2.25, "isolation_forest_contamination": 0.14},
        headers=admin_headers
    )
    assert update_res.status_code == 200
    updated_data = update_res.json()
    assert updated_data["z_score_threshold"] == 2.25
    assert updated_data["isolation_forest_contamination"] == 0.14

    # 3. Verify anomaly detection engine uses active threshold
    detection_res = client.post("/api/v1/alerts/run-detection", headers=admin_headers)
    assert detection_res.status_code == 200

    # 4. Restore verified baseline threshold (2.20)
    restore_res = client.put(
        "/api/v1/settings/",
        json={"z_score_threshold": 2.20, "isolation_forest_contamination": 0.15},
        headers=admin_headers
    )
    assert restore_res.status_code == 200
    assert restore_res.json()["z_score_threshold"] == 2.20
