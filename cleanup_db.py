import sqlite3

conn = sqlite3.connect('backend/mindcare.db')
cur = conn.cursor()

# Remove test-inserted records
cur.execute("DELETE FROM programme_records WHERE source_dataset LIKE 'CSV Import: test%'")
cur.execute("DELETE FROM referral_records WHERE id > 150")
cur.execute("DELETE FROM users WHERE email LIKE 'test.%'")
conn.commit()

print('Programme records:', cur.execute('SELECT COUNT(*) FROM programme_records').fetchone()[0])
print('By district:', cur.execute('SELECT district, count(*) FROM programme_records GROUP BY district').fetchall())
print('Referrals:', cur.execute('SELECT COUNT(*) FROM referral_records').fetchone()[0])
print('By district:', cur.execute('SELECT district, count(*) FROM referral_records GROUP BY district').fetchall())

cur.execute("""
    SELECT 
        SUM(CASE WHEN follow_up_status = 'Completed' THEN 1 ELSE 0 END) as comp,
        COUNT(*) as tot,
        ROUND(CAST(SUM(CASE WHEN follow_up_status = 'Completed' THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100.0, 1) as rate
    FROM referral_records
""")
print('Statewide referral stats (comp, tot, rate%):', cur.fetchone())
conn.close()

