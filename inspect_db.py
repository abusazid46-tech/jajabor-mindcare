import sqlite3

db_path = r"C:\Users\sonow\.gemini\antigravity\scratch\jajabor-mindcare\backend\mindcare.db"
conn = sqlite3.connect(db_path)
cur = conn.cursor()

tables = [
    'users',
    'programme_records',
    'aggregated_monthly_metrics',
    'counselling_capacities',
    'outreach_camps',
    'referral_records',
    'pattern_alerts',
    'planning_recommendations',
    'data_ingestion_jobs',
    'audit_logs'
]

print("=== TABLE ROW COUNTS ===")
for t in tables:
    cur.execute(f"SELECT COUNT(*) FROM {t}")
    print(f"{t}: {cur.fetchone()[0]}")

print("\n=== PROGRAMME RECORDS BY DISTRICT ===")
cur.execute("SELECT district, COUNT(*) FROM programme_records GROUP BY district")
for row in cur.fetchall():
    print(row)

print("\n=== REFERRAL RECORDS BY DISTRICT & STATUS ===")
cur.execute("SELECT district, referral_status, COUNT(*) FROM referral_records GROUP BY district, referral_status")
for row in cur.fetchall():
    print(row)

print("\n=== REFERRAL RECORDS BY FOLLOW_UP_STATUS ===")
cur.execute("SELECT district, follow_up_status, COUNT(*) FROM referral_records GROUP BY district, follow_up_status")
for row in cur.fetchall():
    print(row)

print("\n=== COUNSELLING CAPACITIES ===")
cur.execute("SELECT district, active_counsellors, total_capacity, active_caseload FROM counselling_capacities")
for row in cur.fetchall():
    print(row)

print("\n=== OUTREACH CAMPS ===")
cur.execute("SELECT id, title, district, status, target_beneficiaries, actual_beneficiaries FROM outreach_camps")
for row in cur.fetchall():
    print(row)

print("\n=== PATTERN ALERTS ===")
cur.execute("SELECT id, title, district, status, severity, z_score FROM pattern_alerts")
for row in cur.fetchall():
    print(row)

print("\n=== USERS ===")
cur.execute("SELECT id, email, full_name, role, district, is_active FROM users")
for row in cur.fetchall():
    print(row)

print("\n=== AUDIT LOGS COUNT & SAMPLE ===")
cur.execute("SELECT COUNT(*) FROM audit_logs")
print("Total audit logs:", cur.fetchone()[0])
cur.execute("SELECT id, user_email, user_role, action, resource_type, timestamp FROM audit_logs ORDER BY id DESC LIMIT 5")
for row in cur.fetchall():
    print(row)
