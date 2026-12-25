import sqlite3

conn = sqlite3.connect('backend/mindcare.db')
cur = conn.cursor()

print('=== 1. PROGRAMME RECORDS ===')
cur.execute('SELECT district, count(*) FROM programme_records GROUP BY district')
for r in cur.fetchall(): print(r)
print('Total:', cur.execute('SELECT COUNT(*) FROM programme_records').fetchone()[0])

print('\n=== 2. REFERRALS ===')
cur.execute('SELECT district, follow_up_status, count(*) FROM referral_records GROUP BY district, follow_up_status')
for r in cur.fetchall(): print(r)

cur.execute('SELECT district, count(*) FROM referral_records GROUP BY district')
for r in cur.fetchall(): print('District total:', r)

cur.execute("""
    SELECT 
        SUM(CASE WHEN follow_up_status = 'Completed' THEN 1 ELSE 0 END) as comp,
        COUNT(*) as tot,
        ROUND(CAST(SUM(CASE WHEN follow_up_status = 'Completed' THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100.0, 1) as rate
    FROM referral_records
""")
print('Statewide referral stats (comp, tot, rate%):', cur.fetchone())

cur.execute("""
    SELECT 
        district,
        SUM(CASE WHEN follow_up_status = 'Completed' THEN 1 ELSE 0 END) as comp,
        COUNT(*) as tot,
        ROUND(CAST(SUM(CASE WHEN follow_up_status = 'Completed' THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100.0, 1) as rate
    FROM referral_records GROUP BY district
""")
for r in cur.fetchall(): print('District follow-up rate:', r)

print('\n=== 3. MONTHS IN AGGREGATED METRICS ===')
cur.execute('SELECT DISTINCT month_str FROM aggregated_monthly_metrics ORDER BY month_str')
months = [r[0] for r in cur.fetchall()]
print('Months count:', len(months), 'Months:', months)

print('\n=== 4. COUNSELLING CAPACITIES ===')
cur.execute('SELECT district, SUM(active_counsellors), SUM(monthly_client_capacity), SUM(current_active_caseload), ROUND(CAST(SUM(current_active_caseload) AS FLOAT)/SUM(monthly_client_capacity)*100.0, 1) FROM counselling_capacities GROUP BY district')
for r in cur.fetchall(): print(r)

cur.execute('SELECT SUM(active_counsellors), SUM(monthly_client_capacity), SUM(current_active_caseload), ROUND(CAST(SUM(current_active_caseload) AS FLOAT)/SUM(monthly_client_capacity)*100.0, 1) FROM counselling_capacities')
print('Statewide capacity:', cur.fetchone())

print('\n=== 5. OUTREACH CAMPS ===')
cur.execute('SELECT id, camp_code, district, status, approval_status, expected_beneficiaries, actual_beneficiaries, approved_by FROM outreach_camps')
for r in cur.fetchall(): print(r)
print('Total expected beneficiaries:', cur.execute('SELECT SUM(expected_beneficiaries) FROM outreach_camps').fetchone()[0])

print('\n=== 6. PATTERN ALERTS ===')
cur.execute('SELECT id, alert_code, district, metric_name, severity, review_status, reviewed_by FROM pattern_alerts')
for r in cur.fetchall(): print(r)

print('\n=== 7. PLANNING RECOMMENDATIONS ===')
cur.execute('SELECT id, recommendation_code, district, title, approval_status, reviewed_by, expected_operational_benefit FROM planning_recommendations')
for r in cur.fetchall(): print(r)
