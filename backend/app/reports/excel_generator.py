import io
from datetime import datetime, timezone
from sqlalchemy.orm import Session
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from app.core.config import settings
from app.models.programme_data import AggregatedMonthlyMetric, ProgrammeRecord
from app.models.capacity import CounsellingCapacity
from app.models.referral import ReferralRecord
from app.models.alert import PatternAlert

def generate_excel_report(db: Session, district: str = None) -> io.BytesIO:
    wb = openpyxl.Workbook()
    # Remove default sheet
    wb.remove(wb.active)

    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="1E3A5F", end_color="1E3A5F", fill_type="solid")
    title_font = Font(name="Calibri", size=14, bold=True, color="0F2942")
    disclaimer_font = Font(name="Calibri", size=10, italic=True, color="718096")

    # Sheet 1: Executive Summary
    ws_summary = wb.create_sheet(title="Summary")
    ws_summary.append(["JAJABOR MINDCARE INTELLIGENCE - ADMINISTRATIVE DEMONSTRATION REPORT"])
    ws_summary.append(["NESFIC 2026 Challenge NESFIC-D-29 | Jajabor AI, Guwahati"])
    ws_summary.append(["DISCLAIMER: Synthetic demonstration data for technical demonstration. Not official government statistics or NHM endorsement."])
    ws_summary.append([f"Report Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')}"])
    ws_summary.append([f"Scope: {district if district else 'Statewide Pilot (Kamrup Metro & Barpeta)'}"])
    ws_summary.append([f"DATA CLASSIFICATION: {settings.DATA_DISCLAIMER}"])
    ws_summary.append([])

    ws_summary["A1"].font = title_font
    ws_summary["A6"].font = disclaimer_font

    ws_summary.append(["Indicator", "Value"])
    pr_q = db.query(ProgrammeRecord)
    if district:
        pr_q = pr_q.filter(ProgrammeRecord.district == district)
    tot_reqs = pr_q.count()

    ref_q = db.query(ReferralRecord)
    if district:
        ref_q = ref_q.filter(ReferralRecord.district == district)
    tot_refs = ref_q.count()
    comp_refs = ref_q.filter(ReferralRecord.referral_status.in_(["Follow-up Completed", "Closed"])).count()
    comp_fu = ref_q.filter(ReferralRecord.follow_up_status == "Completed").count()

    cap_q = db.query(CounsellingCapacity)
    if district:
        cap_q = cap_q.filter(CounsellingCapacity.district == district)
    caps = cap_q.all()
    tot_couns = sum(c.active_counsellors for c in caps)
    tot_capacity = sum(c.monthly_client_capacity for c in caps)

    ws_summary.append(["Total Programme Records Analysed", tot_reqs])
    ws_summary.append(["Active Counselling Personnel", tot_couns])
    ws_summary.append(["Total Monthly Client Capacity", tot_capacity])
    ws_summary.append(["Total Referrals Coordinated", tot_refs])
    ws_summary.append(["Completed Referrals", comp_refs])
    ws_summary.append(["Follow-up Check-ins Completed", comp_fu])

    # Sheet 2: District Monthly Aggregates
    ws_monthly = wb.create_sheet(title="Monthly Trends")
    monthly_headers = [
        "District", "Block", "Year", "Month", "Service Requests",
        "Sessions Held", "Referrals Initiated", "Referrals Completed",
        "Followups Scheduled", "Followups Completed", "Active Counsellors"
    ]
    ws_monthly.append(monthly_headers)
    for col_num in range(1, len(monthly_headers) + 1):
        cell = ws_monthly.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = header_fill

    m_q = db.query(AggregatedMonthlyMetric)
    if district:
        m_q = m_q.filter(AggregatedMonthlyMetric.district == district)
    for m in m_q.order_by(AggregatedMonthlyMetric.year.desc(), AggregatedMonthlyMetric.month.desc()).all():
        ws_monthly.append([
            m.district, m.block, m.year, m.month, m.service_requests_count,
            m.counselling_sessions_held, m.referrals_initiated, m.referrals_completed,
            m.followups_scheduled, m.followups_completed, m.active_counsellors
        ])

    # Sheet 3: Capacities
    ws_cap = wb.create_sheet(title="Counselling Facilities")
    cap_headers = [
        "District", "Block", "Facility Name", "Facility Type",
        "Sanctioned", "Active", "Monthly Capacity", "Active Caseload", "Utilization (%)", "Status"
    ]
    ws_cap.append(cap_headers)
    for col_num in range(1, len(cap_headers) + 1):
        cell = ws_cap.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = header_fill
    for c in caps:
        ws_cap.append([
            c.district, c.block, c.facility_name, c.facility_type,
            c.sanctioned_counsellors, c.active_counsellors, c.monthly_client_capacity,
            c.current_active_caseload, c.utilization_rate, c.status
        ])

    # Sheet 4: AI Pattern Alerts
    ws_alerts = wb.create_sheet(title="AI Pattern Alerts")
    alert_headers = [
        "Alert Code", "District", "Block", "Metric", "Observed", "Baseline", "Change (%)",
        "Severity", "Model Used", "Status"
    ]
    ws_alerts.append(alert_headers)
    for col_num in range(1, len(alert_headers) + 1):
        cell = ws_alerts.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = header_fill
    alt_q = db.query(PatternAlert)
    if district:
        alt_q = alt_q.filter(PatternAlert.district == district)
    for a in alt_q.all():
        ws_alerts.append([
            a.alert_code, a.district, a.block, a.metric_name, a.observed_value,
            a.baseline_value, a.magnitude_of_change, a.severity, a.model_used, a.review_status
        ])

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output

