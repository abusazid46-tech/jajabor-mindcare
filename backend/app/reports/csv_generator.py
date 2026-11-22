import io
import csv
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.programme_data import AggregatedMonthlyMetric
from app.models.capacity import CounsellingCapacity
from app.models.referral import ReferralRecord

def generate_csv_report(db: Session, district: str = None) -> io.StringIO:
    output = io.StringIO()
    writer = csv.writer(output)

    # Header & Governance metadata
    writer.writerow(["JAJABOR MINDCARE INTELLIGENCE - ADMINISTRATIVE DEMONSTRATION REPORT"])
    writer.writerow(["NESFIC 2026 Challenge NESFIC-D-29 | Jajabor AI, Guwahati"])
    writer.writerow(["DISCLAIMER", "Synthetic Demonstration Dataset. Not official government statistics or NHM endorsement."])
    writer.writerow(["Generated At", datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")])
    writer.writerow(["Data Period", "Longitudinal 24 Months"])
    writer.writerow(["Scope", district if district else "Statewide Pilot (Kamrup Metro & Barpeta)"])
    writer.writerow(["Classification", settings.DATA_DISCLAIMER])
    writer.writerow([])

    # 1. District Monthly Aggregate Metrics
    writer.writerow(["--- SECTION 1: DISTRICT & BLOCK MONTHLY AGGREGATES ---"])
    writer.writerow([
        "District", "Block", "Year", "Month", "Service Requests",
        "Sessions Held", "Referrals Initiated", "Referrals Completed",
        "Followups Scheduled", "Followups Completed", "Active Counsellors"
    ])

    query = db.query(AggregatedMonthlyMetric)
    if district:
        query = query.filter(AggregatedMonthlyMetric.district == district)
    
    metrics = query.order_by(AggregatedMonthlyMetric.year.desc(), AggregatedMonthlyMetric.month.desc()).all()
    for m in metrics:
        writer.writerow([
            m.district, m.block, m.year, m.month, m.service_requests_count,
            m.counselling_sessions_held, m.referrals_initiated, m.referrals_completed,
            m.followups_scheduled, m.followups_completed, m.active_counsellors
        ])

    writer.writerow([])
    # 2. Counselling Facility Capacity
    writer.writerow(["--- SECTION 2: COUNSELLING FACILITY CAPACITIES ---"])
    writer.writerow([
        "District", "Block", "Facility Name", "Facility Type",
        "Active Counsellors", "Monthly Capacity", "Active Caseload", "Utilization Rate (%)", "Status"
    ])

    cap_q = db.query(CounsellingCapacity)
    if district:
        cap_q = cap_q.filter(CounsellingCapacity.district == district)
    capacities = cap_q.all()
    for c in capacities:
        writer.writerow([
            c.district, c.block, c.facility_name, c.facility_type,
            c.active_counsellors, c.monthly_client_capacity, c.current_active_caseload,
            c.utilization_rate, c.status
        ])

    output.seek(0)
    return output

