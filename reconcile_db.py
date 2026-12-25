import sqlite3
import random
from datetime import datetime, date, timedelta

db_path = "backend/mindcare.db"
conn = sqlite3.connect(db_path)
cur = conn.cursor()

# -------------------------------------------------------------
# 1. Aggregated Monthly Metrics: Exactly 12 continuous months (2025-11 to 2026-10)
# -------------------------------------------------------------
cur.execute("DELETE FROM aggregated_monthly_metrics")

districts_blocks = {
    'Kamrup Metro': ['Dispur', 'Guwahati Central', 'Sonapur', 'Chandrapur'],
    'Barpeta': ['Barpeta Town', 'Howly', 'Sarbhog', 'Bajali']
}

months = [
    '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04',
    '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'
]
assert len(months) == 12

random.seed(42)
for idx, m_str in enumerate(months):
    y, m = map(int, m_str.split('-'))
    is_exam_season = m in [2, 3, 4]
    growth_factor = 1.0 + (idx * 0.02)
    
    for dist, blocks in districts_blocks.items():
        for blk in blocks:
            base_req = 70 if dist == 'Kamrup Metro' else 50
            if blk in ['Dispur', 'Barpeta Town']:
                base_req += 35
            
            req_count = int(base_req * growth_factor * (1.35 if is_exam_season else 1.0) + random.randint(-4, 6))
            req_count = max(25, req_count)
            
            sessions = int(req_count * 0.82)
            ref_init = int(req_count * 0.22)
            ref_comp = int(ref_init * 0.85)
            
            if blk in ['Sonapur', 'Sarbhog'] and idx >= 6:
                fu_rate = random.uniform(0.52, 0.62)
            else:
                fu_rate = random.uniform(0.78, 0.90)
                
            fu_sched = max(5, int(ref_comp * 0.95))
            fu_comp = int(fu_sched * fu_rate)
            counsellors = 3 if blk in ['Dispur', 'Barpeta Town'] else (2 if blk in ['Guwahati Central', 'Howly'] else 1)
            camps = 1 if (idx % 3 == 0 and blk in ['Dispur', 'Barpeta Town', 'Sonapur', 'Sarbhog']) else 0
            participants = camps * random.randint(150, 220)
            
            cur.execute("""
                INSERT INTO aggregated_monthly_metrics 
                (district, block, year, month, month_str, service_requests_count, counselling_sessions_held,
                 referrals_initiated, referrals_completed, followups_scheduled, followups_completed,
                 active_counsellors, outreach_camps_held, camp_participants_reached, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (dist, blk, y, m, m_str, req_count, sessions, ref_init, ref_comp, fu_sched, fu_comp, counsellors, camps, participants, datetime.now()))

print("Seeded aggregated_monthly_metrics with 12 continuous months. Total rows:", cur.execute("SELECT COUNT(*) FROM aggregated_monthly_metrics").fetchone()[0])

# -------------------------------------------------------------
# 2. Re-seed referral_records: Exactly 150 records
# Kamrup Metro: 86 records (45 completed, 41 pending)
# Barpeta: 64 records (33 completed, 31 pending)
# Statewide: 78 completed (52.0%), 72 pending (48.0%)
# -------------------------------------------------------------
cur.execute("DELETE FROM referral_records")

facilities_km = [
    "GMCH Psychiatric Unit (Demonstration)",
    "MMCH Mental Health Counselling Cell (Demonstration)",
    "Sonapur Sub-District Hospital",
    "Chandrapur CHC Counselling Desk"
]

facilities_bp = [
    "FAAMC Mental Health Clinic (Demonstration)",
    "Barpeta Civil Hospital Tele-Counselling Cell",
    "Howly Community Health Centre",
    "Sarbhog Rural Health Sub-centre"
]

service_categories = [
    "Stress & Academic Pressure",
    "General Anxiety & Somatic Concerns",
    "Depressive Mood Symptoms",
    "Substance Misuse Support",
    "Family & Relationship Conflict",
    "Sleep Disturbance"
]

counsellors_km = [
    "Demo Counsellor - Dr. D. Phukan (GMCH)",
    "Demo Counsellor - M. Barman (MMCH)",
    "Demo Counsellor - H. Goswami (Sonapur SDH)",
    "Demo Counsellor - District Tele-Desk"
]

counsellors_bp = [
    "Demo Counsellor - Dr. N. Islam (FAAMC)",
    "Demo Counsellor - B. Das (Barpeta Civil)",
    "Demo Counsellor - M. Kalita (Howly Desk)",
    "Demo Counsellor - District Tele-Desk"
]

originating_services = ["Tele-MANAS Helpline", "Outreach Camp", "PHC Screening Desk"]

random.seed(101)

# Helper to create referral record tuple
def make_referral(i, dist, is_completed):
    blocks = districts_blocks[dist]
    blk = random.choice(blocks)
    facs = facilities_km if dist == "Kamrup Metro" else facilities_bp
    dest = random.choice(facs)
    couns = counsellors_km if dist == "Kamrup Metro" else counsellors_bp
    assigned_prof = random.choice(couns)
    category = random.choice(service_categories)
    origin = random.choice(originating_services)
    
    code = f"REF-{'KM' if dist == 'Kamrup Metro' else 'BP'}-2026-{i:04d}"
    pseudo_id = f"PSEUDO-AS-{1000 + i}"
    
    days_ago = random.randint(10, 85)
    r_date = date.today() - timedelta(days=days_ago)
    fu_due = r_date + timedelta(days=14)
    
    if is_completed:
        st = random.choices(["Follow-up Completed", "Closed"], weights=[0.85, 0.15])[0]
        fu_st = "Completed"
        notes = "Telephonic follow-up call conducted. Individual confirmed adherence to guidance and reported positive engagement."
        last_contact = r_date + timedelta(days=random.randint(7, 14))
    else:
        st = random.choices(["New", "Pending Review", "Referred", "Follow-up Scheduled"], weights=[0.20, 0.30, 0.25, 0.25])[0]
        fu_st = random.choices(["Pending", "In Progress", "Overdue"], weights=[0.45, 0.35, 0.20])[0]
        notes = "Follow-up contact pending; ASHA supervisor notified for field outreach."
        last_contact = r_date + timedelta(days=5) if fu_st == "In Progress" else None

    rev_notes = "Administrative referral logged for specialist counselling follow-up. Demonstrative synthetic record."
    
    return (
        code, pseudo_id, dist, blk, origin, dest, category, r_date,
        assigned_prof, st, fu_due, fu_st, notes, rev_notes, True, last_contact,
        datetime.now(), datetime.now()
    )

referral_rows = []
# 86 for Kamrup Metro (45 completed, 41 pending)
for idx in range(1, 46):
    referral_rows.append(make_referral(idx, "Kamrup Metro", is_completed=True))
for idx in range(46, 87):
    referral_rows.append(make_referral(idx, "Kamrup Metro", is_completed=False))

# 64 for Barpeta (33 completed, 31 pending)
for idx in range(87, 120):
    referral_rows.append(make_referral(idx, "Barpeta", is_completed=True))
for idx in range(120, 151):
    referral_rows.append(make_referral(idx, "Barpeta", is_completed=False))

assert len(referral_rows) == 150

cur.executemany("""
    INSERT INTO referral_records 
    (referral_code, pseudonym_id, district, block, originating_service, destination_facility,
     service_category, referral_date, assigned_professional, referral_status, follow_up_due_date,
     follow_up_status, follow_up_notes, professional_review_notes, consent_recorded, last_contact_date,
     created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
""", referral_rows)

print("Seeded referral_records: Exactly 150 rows. Count:", cur.execute("SELECT COUNT(*) FROM referral_records").fetchone()[0])

# -------------------------------------------------------------
# 3. Update planning_recommendations: Fictional personas, realistic benefits
# -------------------------------------------------------------
cur.execute("""
    UPDATE planning_recommendations
    SET reviewed_by = 'Demo DPM Kamrup (M. Kalita - Demo)',
        expected_operational_benefit = 'Potential operational benefit: Relieve tertiary hospital triage strain; earlier administrative identification of exam stress (subject to operational validation).'
    WHERE id = 1
""")

cur.execute("""
    UPDATE planning_recommendations
    SET reviewed_by = NULL,
        expected_operational_benefit = 'Potential operational benefit: Intended to mitigate loss to follow-up and improve continuity of contact toward administrative benchmark (subject to field capacity).'
    WHERE id = 2
""")

cur.execute("""
    UPDATE planning_recommendations
    SET reviewed_by = NULL,
        expected_operational_benefit = 'Potential operational benefit: Intended to address referral intake lag and balance caseload utilization across available facilities (subject to operational validation).'
    WHERE id = 3
""")

cur.execute("""
    UPDATE planning_recommendations
    SET reviewed_by = 'Demo DPM Barpeta (A. Das - Demo)',
        expected_operational_benefit = 'Potential operational benefit: Direct outreach to underserved workers; de-stigmatization of mental wellness help-seeking (subject to operational validation).'
    WHERE id = 4
""")

# -------------------------------------------------------------
# 4. Update outreach_camps: Fictional personas, ensure 790 expected beneficiaries
# -------------------------------------------------------------
cur.execute("""
    UPDATE outreach_camps
    SET approved_by = 'Demo DPM Kamrup (M. Kalita - Demo)'
    WHERE id = 1
""")

cur.execute("""
    UPDATE outreach_camps
    SET approved_by = 'Demo DPM Barpeta (A. Das - Demo)'
    WHERE id = 3
""")

# -------------------------------------------------------------
# 5. Update pattern_alerts: Fictional reviewer personas
# -------------------------------------------------------------
cur.execute("""
    UPDATE pattern_alerts
    SET reviewed_by = 'Demo DPM Kamrup (M. Kalita - Demo)'
    WHERE id = 2
""")

cur.execute("""
    UPDATE pattern_alerts
    SET reviewed_by = 'Demo DPM Barpeta (A. Das - Demo)'
    WHERE id = 3
""")

conn.commit()
conn.close()
print("Database successfully reconciled!")

