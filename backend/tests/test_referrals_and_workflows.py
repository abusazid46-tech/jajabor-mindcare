import io
from datetime import date, timedelta

def test_referral_crud_workflow(client, counsellor_token):
    headers = {"Authorization": f"Bearer {counsellor_token}"}
    
    # 1. Create referral
    payload = {
        "pseudonym_id": "PSEUDO-TEST-9999",
        "district": "Kamrup Metro",
        "block": "Dispur",
        "originating_service": "Tele-MANAS Helpline",
        "destination_facility": "GMCH Psychiatric Unit",
        "service_category": "Stress & Academic Pressure",
        "referral_date": date.today().isoformat(),
        "assigned_professional": "Dr. Debabrat Phukan (GMCH)",
        "follow_up_due_date": (date.today() + timedelta(days=14)).isoformat(),
        "consent_recorded": True,
        "professional_review_notes": "Triage evaluation completed."
    }
    create_res = client.post("/api/v1/referrals/", json=payload, headers=headers)
    assert create_res.status_code == 200
    ref_data = create_res.json()
    ref_id = ref_data["id"]
    assert ref_data["referral_status"] == "New"
    assert ref_data["pseudonym_id"] == "PSEUDO-TEST-9999"

    # 2. Update referral status
    update_res = client.put(
        f"/api/v1/referrals/{ref_id}",
        json={
            "referral_status": "Follow-up Scheduled",
            "follow_up_status": "In Progress",
            "follow_up_notes": "Contacted client; first counselling session booked."
        },
        headers=headers
    )
    assert update_res.status_code == 200
    updated_data = update_res.json()
    assert updated_data["referral_status"] == "Follow-up Scheduled"
    assert updated_data["follow_up_status"] == "In Progress"

def test_telemanas_csv_ingestion(client, data_analyst_token):
    import uuid
    uid = uuid.uuid4().hex[:6]
    headers = {"Authorization": f"Bearer {data_analyst_token}"}
    csv_content = (
        "CallID,District,Block,Date,Category,Duration,AgeGroup,Gender,Urgency,ReferralNeeded\n"
        f"TM-BATCH-{uid}-1,Kamrup Metro,Dispur,2026-11-20,Stress & Academic Pressure,420,15-24,Female,Routine Informational,No\n"
        f"TM-BATCH-{uid}-2,Barpeta,Barpeta Town,2026-11-20,General Anxiety & Somatic Concerns,510,25-44,Male,Moderate Emotional Distress,Yes\n"
    )
    files = {"file": ("test_telemanas.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")}
    res = client.post("/api/v1/ingestion/upload-csv", files=files, headers=headers)
    assert res.status_code == 200
    job = res.json()
    assert job["valid_rows"] == 2
    assert job["status"] == "Success"

def test_report_downloads(client, state_admin_token, counsellor_token):
    headers = {"Authorization": f"Bearer {state_admin_token}"}

    # CSV report as state admin
    csv_res = client.get("/api/v1/reports/export/csv", headers=headers)
    assert csv_res.status_code == 200
    assert "JAJABOR MINDCARE INTELLIGENCE" in csv_res.text

    # Excel report as state admin
    excel_res = client.get("/api/v1/reports/export/excel", headers=headers)
    assert excel_res.status_code == 200
    assert len(excel_res.content) > 1000

    # PDF report as state admin
    pdf_res = client.get("/api/v1/reports/export/pdf", headers=headers)
    assert pdf_res.status_code == 200
    assert pdf_res.content.startswith(b"%PDF")

    # Verify that counsellor role is forbidden from exporting bulk administrative reports
    counsellor_headers = {"Authorization": f"Bearer {counsellor_token}"}
    forbidden_res = client.get("/api/v1/reports/export/csv", headers=counsellor_headers)
    assert forbidden_res.status_code == 403
