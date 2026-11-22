"""
Seed script for Jajabor MindCare Intelligence.
Generates realistic, de-identified, and strictly synthetic demonstration data for
NESFIC 2026 Challenge NESFIC-D-29 (Kamrup Metro and Barpeta pilot districts).

DISCLAIMER:
SYNTHETIC DEMONSTRATION DATA — NOT ACTUAL PATIENT OR GOVERNMENT DATA.
"""

import sys
import os
import random
from datetime import date, datetime, timedelta, timezone

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User
from app.models.programme_data import ProgrammeRecord, AggregatedMonthlyMetric
from app.models.capacity import CounsellingCapacity
from app.models.outreach import OutreachCamp
from app.models.referral import ReferralRecord
from app.models.alert import PatternAlert
from app.models.recommendation import PlanningRecommendation
from app.models.ingestion import DataIngestionJob
from app.models.audit_log import AuditLog

def seed_database():
    print("=" * 70)
    print("JAJABOR MINDCARE INTELLIGENCE - DATABASE INITIALIZATION & SEEDING")
    print("National Health Mission, Assam | Challenge ID: NESFIC-D-29")
    print("DISCLAIMER: SYNTHETIC DEMONSTRATION DATA — NOT ACTUAL PATIENT DATA")
    print("=" * 70)

    # 1. Create tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if users already exist
        if db.query(User).first():
            print("Database already contains data. Clearing existing records for clean seed...")
            db.query(AuditLog).delete()
            db.query(PlanningRecommendation).delete()
            db.query(PatternAlert).delete()
            db.query(ReferralRecord).delete()
            db.query(OutreachCamp).delete()
            db.query(CounsellingCapacity).delete()
            db.query(AggregatedMonthlyMetric).delete()
            db.query(ProgrammeRecord).delete()
            db.query(DataIngestionJob).delete()
            db.query(User).delete()
            db.commit()

        # 2. Seed Users across all 5 roles (Explicit Fictional Demonstration Identities)
        default_pwd = get_password_hash("Mindcare@2026")
        users = [
            User(
                email="state.admin.demo@example.org",
                full_name="Demo State Admin (Dr. A. Sarma - Demo)",
                hashed_password=default_pwd,
                role="state_admin",
                district=None,
                is_active=True
            ),
            User(
                email="kamrup.manager.demo@example.org",
                full_name="Demo DPM Kamrup (M. Kalita - Demo)",
                hashed_password=default_pwd,
                role="district_manager",
                district="Kamrup Metro",
                is_active=True
            ),
            User(
                email="barpeta.manager.demo@example.org",
                full_name="Demo DPM Barpeta (B. Pathak - Demo)",
                hashed_password=default_pwd,
                role="district_manager",
                district="Barpeta",
                is_active=True
            ),
            User(
                email="counsellor.demo@example.org",
                full_name="Demo Senior Counsellor (R. Begum - Demo)",
                hashed_password=default_pwd,
                role="counsellor",
                district="Kamrup Metro",
                is_active=True
            ),
            User(
                email="data.analyst.demo@example.org",
                full_name="Demo Data Analyst (P. Deka - Demo)",
                hashed_password=default_pwd,
                role="data_analyst",
                district=None,
                is_active=True
            ),
            User(
                email="system.admin.demo@example.org",
                full_name="Demo System Admin (T. Bora - Demo)",
                hashed_password=default_pwd,
                role="system_admin",
                district=None,
                is_active=True
            )
        ]
        db.add_all(users)
        db.commit()
        print(f"Created {len(users)} official role accounts (Password: Mindcare@2026)")

        # 3. Seed Counselling Capacities
        capacities = [
            # Kamrup Metro
            CounsellingCapacity(
                district="Kamrup Metro",
                block="Dispur",
                facility_name="Gauhati Medical College & Hospital (GMCH) Psychiatric Unit",
                facility_type="Tertiary Hospital",
                sanctioned_counsellors=4,
                active_counsellors=3,
                monthly_client_capacity=360,
                current_active_caseload=330,
                utilization_rate=91.7,
                status="Overloaded",
                contact_email="gmch.psychiatry@assamgov.in",
                last_audit_date=date(2026, 11, 1)
            ),
            CounsellingCapacity(
                district="Kamrup Metro",
                block="Guwahati Central",
                facility_name="Mahendra Mohan Choudhury Hospital (MMCH) Counselling Cell",
                facility_type="District Hospital",
                sanctioned_counsellors=3,
                active_counsellors=2,
                monthly_client_capacity=220,
                current_active_caseload=175,
                utilization_rate=79.5,
                status="Optimal",
                contact_email="mmch.dmhp@assamgov.in",
                last_audit_date=date(2026, 11, 5)
            ),
            CounsellingCapacity(
                district="Kamrup Metro",
                block="Sonapur",
                facility_name="Sonapur Sub-District Hospital Mental Health OPD",
                facility_type="Sub-District Hospital",
                sanctioned_counsellors=2,
                active_counsellors=1,
                monthly_client_capacity=110,
                current_active_caseload=96,
                utilization_rate=87.3,
                status="Moderate Strain",
                contact_email="sonapur.sdh@assamgov.in",
                last_audit_date=date(2026, 10, 28)
            ),
            CounsellingCapacity(
                district="Kamrup Metro",
                block="Chandrapur",
                facility_name="Chandrapur Community Health Centre Counselling Desk",
                facility_type="Community Health Centre",
                sanctioned_counsellors=1,
                active_counsellors=1,
                monthly_client_capacity=90,
                current_active_caseload=55,
                utilization_rate=61.1,
                status="Optimal",
                contact_email="chandrapur.chc@assamgov.in",
                last_audit_date=date(2026, 11, 2)
            ),
            # Barpeta
            CounsellingCapacity(
                district="Barpeta",
                block="Barpeta Town",
                facility_name="Fakhruddin Ali Ahmed Medical College (FAAMC) Mental Health Clinic",
                facility_type="Tertiary Hospital",
                sanctioned_counsellors=3,
                active_counsellors=2,
                monthly_client_capacity=240,
                current_active_caseload=225,
                utilization_rate=93.8,
                status="Overloaded",
                contact_email="faamc.psychiatry@assamgov.in",
                last_audit_date=date(2026, 10, 25)
            ),
            CounsellingCapacity(
                district="Barpeta",
                block="Howly",
                facility_name="Barpeta Civil Hospital Tele-Counselling Node",
                facility_type="District Hospital",
                sanctioned_counsellors=2,
                active_counsellors=2,
                monthly_client_capacity=180,
                current_active_caseload=138,
                utilization_rate=76.7,
                status="Optimal",
                contact_email="barpeta.civilhosp@assamgov.in",
                last_audit_date=date(2026, 11, 8)
            ),
            CounsellingCapacity(
                district="Barpeta",
                block="Sarbhog",
                facility_name="Sarbhog Model Hospital Counselling Cell",
                facility_type="Sub-District Hospital",
                sanctioned_counsellors=2,
                active_counsellors=1,
                monthly_client_capacity=100,
                current_active_caseload=82,
                utilization_rate=82.0,
                status="Moderate Strain",
                contact_email="sarbhog.sdh@assamgov.in",
                last_audit_date=date(2026, 11, 4)
            ),
            CounsellingCapacity(
                district="Barpeta",
                block="Bajali",
                facility_name="Bajali Sub-Divisional Mental Health Unit",
                facility_type="Sub-District Hospital",
                sanctioned_counsellors=1,
                active_counsellors=1,
                monthly_client_capacity=95,
                current_active_caseload=60,
                utilization_rate=63.2,
                status="Optimal",
                contact_email="bajali.health@assamgov.in",
                last_audit_date=date(2026, 10, 30)
            )
        ]
        db.add_all(capacities)
        db.commit()
        print(f"Created {len(capacities)} counselling capacity facility records")

        # 4. Seed 24 Months of Longitudinal Aggregated Monthly Metrics (2024-01 to 2025-12 / 2026)
        random.seed(42)
        districts_blocks = {
            "Kamrup Metro": ["Dispur", "Guwahati Central", "Sonapur", "Chandrapur"],
            "Barpeta": ["Barpeta Town", "Howly", "Sarbhog", "Bajali"]
        }

        monthly_records = []
        start_year = 2025
        # Generate 24 months from Dec 2024 back to Jan 2023 or 2024 to 2026
        # Let's do 24 months ending at 2026-11
        end_date = datetime(2026, 11, 1)
        
        for m_offset in range(24, 0, -1):
            cur_date = end_date - timedelta(days=m_offset * 30.4)
            y = cur_date.year
            m = cur_date.month
            m_str = f"{y:04d}-{m:02d}"

            # Exam season spike (Feb-April)
            is_exam_season = m in [2, 3, 4]
            # Overall trend growth factor over time
            growth_factor = 1.0 + ((24 - m_offset) * 0.02)

            for dist, blocks in districts_blocks.items():
                for blk in blocks:
                    base_req = 70 if dist == "Kamrup Metro" else 50
                    if blk in ["Dispur", "Barpeta Town"]:
                        base_req += 35
                    
                    req_count = int(base_req * growth_factor * (1.35 if is_exam_season else 1.0) + random.randint(-8, 12))
                    req_count = max(20, req_count)

                    sessions = int(req_count * random.uniform(0.70, 0.88))
                    ref_init = int(req_count * random.uniform(0.18, 0.28))
                    ref_comp = int(ref_init * random.uniform(0.72, 0.92))
                    
                    # Declining follow-up in Sonapur and Sarbhog
                    if blk in ["Sonapur", "Sarbhog"] and m_offset < 6:
                        fu_rate = random.uniform(0.52, 0.64)  # Alert-triggering drop
                    else:
                        fu_rate = random.uniform(0.78, 0.94)

                    fu_sched = int(ref_comp * random.uniform(0.85, 1.1))
                    fu_comp = int(fu_sched * fu_rate)

                    counsellors = 3 if blk in ["Dispur", "Barpeta Town"] else (2 if blk in ["Guwahati Central", "Howly"] else 1)
                    camps = random.choice([0, 1, 1, 2])
                    reach = camps * random.randint(110, 220)

                    monthly_records.append(
                        AggregatedMonthlyMetric(
                            district=dist,
                            block=blk,
                            year=y,
                            month=m,
                            month_str=m_str,
                            service_requests_count=req_count,
                            counselling_sessions_held=sessions,
                            referrals_initiated=ref_init,
                            referrals_completed=ref_comp,
                            followups_scheduled=fu_sched,
                            followups_completed=fu_comp,
                            active_counsellors=counsellors,
                            outreach_camps_held=camps,
                            camp_participants_reached=reach
                        )
                    )

        db.add_all(monthly_records)
        db.commit()
        print(f"Created {len(monthly_records)} longitudinal aggregated monthly records (24 months)")

        # 5. Seed ~1,000 Synthetic Programme Interaction Records (Tele-MANAS style)
        service_categories = [
            "Stress & Academic Pressure",
            "General Anxiety & Somatic Concerns",
            "Depressive Mood Symptoms",
            "Substance Misuse Support",
            "Family & Relationship Conflict",
            "Sleep Disturbance"
        ]
        age_groups = ["15-24", "25-44", "45-64", "65+"]
        genders = ["Female", "Male", "Other", "Undisclosed"]
        urgencies = ["Routine Informational", "Moderate Emotional Distress", "Urgent Professional Consultation"]

        interaction_records = []
        for i in range(1, 1051):
            dist = random.choice(["Kamrup Metro", "Kamrup Metro", "Barpeta"]) # slightly more Kamrup
            blk = random.choice(districts_blocks[dist])
            
            # Days back in past 180 days
            days_ago = random.randint(0, 180)
            rec_date = (datetime.now(timezone.utc) - timedelta(days=days_ago)).date()
            
            cat = random.choice(service_categories)
            age = random.choices(age_groups, weights=[0.42, 0.35, 0.16, 0.07])[0]
            gen = random.choices(genders, weights=[0.51, 0.46, 0.01, 0.02])[0]
            urg = random.choices(urgencies, weights=[0.60, 0.32, 0.08])[0]
            ref_needed = True if (urg == "Urgent Professional Consultation" or random.random() < 0.22) else False

            code = f"TM-2026-{'KM' if dist == 'Kamrup Metro' else 'BP'}-{i:05d}"
            
            interaction_records.append(
                ProgrammeRecord(
                    record_code=code,
                    district=dist,
                    block=blk,
                    record_date=rec_date,
                    service_category=cat,
                    call_duration_seconds=random.randint(180, 1200),
                    repeat_caller=random.choice([True, False, False, False]),
                    age_group=age,
                    gender=gen,
                    referral_needed=ref_needed,
                    urgency_level=urg,
                    source_dataset="Tele-MANAS Synthetic Ingestion",
                    is_synthetic=True
                )
            )

        db.add_all(interaction_records)
        db.commit()
        print(f"Created {len(interaction_records)} synthetic programme interaction records (~1,000)")

        # 6. Seed ~200 Synthetic Referral & Follow-up Records
        referral_records = []
        counsellors_list = [
            "Dr. Debabrat Phukan (GMCH)",
            "Maitrayee Barman (MMCH)",
            "Hiranya Goswami (Sonapur SDH)",
            "Dr. Nazrul Islam (FAAMC)",
            "Bandana Das (Barpeta Civil)",
            "Mukund Kalita (DMHP Team)"
        ]
        
        statuses = [
            "New", "Pending Review", "Referred",
            "Follow-up Scheduled", "Follow-up Completed", "Closed"
        ]
        fu_statuses = ["Pending", "In Progress", "Completed", "Overdue"]

        for j in range(1, 215):
            dist = "Kamrup Metro" if j <= 120 else "Barpeta"
            blk = random.choice(districts_blocks[dist])
            dest = (
                "GMCH Psychiatric Unit" if blk in ["Dispur", "Guwahati Central"] else
                ("Sonapur Sub-District Hospital" if blk == "Sonapur" else
                ("Chandrapur CHC Counselling Desk" if blk == "Chandrapur" else
                ("FAAMC Mental Health Clinic" if blk in ["Barpeta Town", "Howly"] else
                "Barpeta Civil Hospital Tele-Counselling Cell")))
            )
            
            days_ago = random.randint(2, 90)
            r_date = (datetime.now(timezone.utc) - timedelta(days=days_ago)).date()
            fu_due = r_date + timedelta(days=14)

            # Assign statuses realistically based on age of referral
            if days_ago < 7:
                st = random.choice(["New", "Pending Review", "Referred"])
                fu_st = "Pending"
            elif days_ago < 25:
                st = random.choice(["Referred", "Follow-up Scheduled"])
                fu_st = random.choice(["Pending", "In Progress"])
            else:
                st = random.choices(statuses, weights=[0.05, 0.05, 0.15, 0.25, 0.40, 0.10])[0]
                if st == "Follow-up Completed" or st == "Closed":
                    fu_st = "Completed"
                elif fu_due < date.today():
                    fu_st = random.choice(["Overdue", "Completed"])
                else:
                    fu_st = "In Progress"

            ref_code = f"REF-{'KM' if dist == 'Kamrup Metro' else 'BP'}-2026-{j:04d}"
            pseudo_id = f"PSEUDO-AS-{random.randint(1000, 9999)}"

            referral_records.append(
                ReferralRecord(
                    referral_code=ref_code,
                    pseudonym_id=pseudo_id,
                    district=dist,
                    block=blk,
                    originating_service=random.choice(["Tele-MANAS Helpline", "Outreach Camp", "PHC Screening"]),
                    destination_facility=dest,
                    service_category=random.choice(service_categories),
                    referral_date=r_date,
                    assigned_professional=random.choice(counsellors_list),
                    referral_status=st,
                    follow_up_due_date=fu_due,
                    follow_up_status=fu_st,
                    follow_up_notes=f"Telephonic follow-up call conducted. Individual reported adherence to guidance." if fu_st == "Completed" else "Follow-up contact initiated via ASHA supervisor.",
                    professional_review_notes="Administrative triage completed. No emergency clinical risk documented.",
                    consent_recorded=True,
                    last_contact_date=r_date + timedelta(days=7) if days_ago > 7 else None
                )
            )

        db.add_all(referral_records)
        db.commit()
        print(f"Created {len(referral_records)} synthetic referral records (~200)")

        # 7. Seed Outreach Programme Camps
        outreach_camps = [
            OutreachCamp(
                camp_code="CAMP-2026-KM-001",
                title="Youth Emotional Resilience & Examination Well-being Camp",
                district="Kamrup Metro",
                block="Dispur",
                target_village_area="Beltola & Dispur High School Complex",
                scheduled_date=date(2026, 11, 28),
                target_audience="Youth & Students",
                focus_topic="Stress & Academic Pressure Management",
                status="Approved",
                assigned_counsellors_count=3,
                expected_beneficiaries=250,
                actual_beneficiaries=0,
                proposed_by_ai=True,
                approval_status="Approved",
                approved_by="Pranab Jyoti Deka (DPM Kamrup Metro)",
                notes="Recommended due to 43% surge in youth academic stress requests during preliminary test cycle."
            ),
            OutreachCamp(
                camp_code="CAMP-2026-KM-002",
                title="Community Mental Health Sensitization Drive",
                district="Kamrup Metro",
                block="Sonapur",
                target_village_area="Sonapur Gaon Panchayat Hall",
                scheduled_date=date(2026, 12, 5),
                target_audience="Rural Women & ASHA Workers",
                focus_topic="Maternal Mental Wellness & Early Screening",
                status="Planned",
                assigned_counsellors_count=2,
                expected_beneficiaries=180,
                actual_beneficiaries=0,
                proposed_by_ai=True,
                approval_status="Draft",
                notes="Focusing on re-engaging rural blocks with declining follow-up completion."
            ),
            OutreachCamp(
                camp_code="CAMP-2026-BP-001",
                title="Substance De-addiction & Family Mental Wellness Camp",
                district="Barpeta",
                block="Barpeta Town",
                target_village_area="Barpeta Road Community Hall",
                scheduled_date=date(2026, 12, 2),
                target_audience="General Public & Youth",
                focus_topic="Substance Misuse & Family Psychoeducation",
                status="Approved",
                assigned_counsellors_count=2,
                expected_beneficiaries=200,
                actual_beneficiaries=0,
                proposed_by_ai=False,
                approval_status="Approved",
                approved_by="Anamika Das (DPM Barpeta)",
                notes="Monthly district outreach camp under DMHP Barpeta."
            ),
            OutreachCamp(
                camp_code="CAMP-2026-BP-002",
                title="Tea Garden Community Mental Well-being Outreach",
                district="Barpeta",
                block="Sarbhog",
                target_village_area="Sarbhog Rural Health Sub-centre",
                scheduled_date=date(2026, 12, 10),
                target_audience="Tea Garden Workers & Youth",
                focus_topic="Stress Relief, Somatic Symptoms & Alcohol Awareness",
                status="Planned",
                assigned_counsellors_count=2,
                expected_beneficiaries=160,
                actual_beneficiaries=0,
                proposed_by_ai=True,
                approval_status="Pending Approval",
                notes="AI generated alert on declining follow-up rates and high capacity strain in Sarbhog."
            )
        ]
        db.add_all(outreach_camps)
        db.commit()
        print(f"Created {len(outreach_camps)} outreach camp records")

        # 8. Seed Pattern Alerts (AI Engine Output)
        pattern_alerts = [
            PatternAlert(
                alert_code="ALT-2026-KM-001",
                district="Kamrup Metro",
                block="Dispur",
                period_start=date(2026, 10, 1),
                period_end=date(2026, 11, 15),
                metric_name="Programme Service Request Volume",
                observed_value=142.0,
                baseline_value=96.4,
                magnitude_of_change=47.3,
                anomaly_score=2.68,
                severity="Critical",
                model_used="Z-Score Anomaly Detector (z=2.68, threshold=2.0)",
                explanation=(
                    "Statistically significant increase of 47.3% in service requests detected in Dispur block "
                    "compared to the 6-month baseline (observed 142 vs baseline 96.4). "
                    "Driven predominantly by Stress & Academic Pressure among 15-24 age group."
                ),
                suggested_action=(
                    "Deploy 1 auxiliary counsellor to GMCH Psychiatric OPD or authorize community-level "
                    "examination stress awareness sessions across Dispur educational institutions."
                ),
                review_status="Pending Review"
            ),
            PatternAlert(
                alert_code="ALT-2026-KM-002",
                district="Kamrup Metro",
                block="Sonapur",
                period_start=date(2026, 10, 1),
                period_end=date(2026, 11, 15),
                metric_name="Follow-up Completion Rate",
                observed_value=56.8,
                baseline_value=84.2,
                magnitude_of_change=-32.5,
                anomaly_score=2.31,
                severity="High",
                model_used="Exponential Moving Average Deviation",
                explanation=(
                    "Noteworthy decline of 32.5% in follow-up completion rate observed in Sonapur block. "
                    "Completion dropped from 84.2% baseline to 56.8%, indicating potential loss to follow-up."
                ),
                suggested_action=(
                    "Coordinate with Sonapur Sub-District Hospital Mental Health Cell and rural ASHA supervisors "
                    "to conduct telephonic contact recovery and address connectivity issues."
                ),
                review_status="Acknowledged",
                reviewed_by="Pranab Jyoti Deka (DPM Kamrup Metro)",
                review_notes="ASHA supervisor notified; review meeting scheduled for next Monday."
            ),
            PatternAlert(
                alert_code="ALT-2026-BP-001",
                district="Barpeta",
                block="Barpeta Town",
                period_start=date(2026, 10, 15),
                period_end=date(2026, 11, 20),
                metric_name="Demand-to-Counsellor Capacity Ratio",
                observed_value=93.8,
                baseline_value=78.5,
                magnitude_of_change=19.5,
                anomaly_score=2.15,
                severity="High",
                model_used="Multivariate Isolation Forest (contamination=0.08)",
                explanation=(
                    "FAAMC Mental Health Clinic facility caseload has reached 93.8% utilization, "
                    "crossing the 85% operational stress benchmark."
                ),
                suggested_action=(
                    "Consider temporary telephonic consultation support from Barpeta Civil Hospital "
                    "to prevent facility intake congestion."
                ),
                review_status="Under Investigation",
                reviewed_by="Anamika Das (DPM Barpeta)"
            ),
            PatternAlert(
                alert_code="ALT-2026-BP-002",
                district="Barpeta",
                block="Sarbhog",
                period_start=date(2026, 10, 1),
                period_end=date(2026, 11, 15),
                metric_name="Follow-up Completion Rate",
                observed_value=59.1,
                baseline_value=81.0,
                magnitude_of_change=-27.0,
                anomaly_score=1.95,
                severity="Medium",
                model_used="Z-Score Anomaly Detector (z=1.95, threshold=1.8)",
                explanation=(
                    "Follow-up completion rate in Sarbhog has decreased by 27.0% compared to baseline. "
                    "Sarbhog Model Hospital reports single active counsellor managing high rural catchment."
                ),
                suggested_action=(
                    "Plan mobile outreach camp and equip community health volunteers with follow-up re-contact sheets."
                ),
                review_status="Pending Review"
            )
        ]
        db.add_all(pattern_alerts)
        db.commit()
        print(f"Created {len(pattern_alerts)} AI pattern detection alert records")

        # 9. Seed Planning Recommendations (AI Planning Engine)
        planning_recs = [
            PlanningRecommendation(
                recommendation_code="REC-2026-KM-001",
                district="Kamrup Metro",
                block="Dispur",
                recommendation_type="Outreach Camp",
                title="Mobilize Community Mental Wellness & Screening Camp in Dispur",
                evidence="Counselling facility utilization in Dispur reached 91.7%. Monthly service demand (142 calls) exceeds 6-month baseline by 47.3%.",
                data_period_analyzed="Past 6 months (May 2026 - Nov 2026)",
                resource_gap_identified="Facility caseload exceeds 90% optimal threshold. 3 active counsellors managing 330 monthly clients.",
                suggested_intervention="Authorize mobile mental health awareness & initial screening camp with DMHP mobile unit in Beltola-Dispur.",
                expected_operational_benefit="Projected 18% reduction in tertiary hospital walk-in triage strain; earlier identification of exam stress.",
                limitations_and_uncertainty="Telephonic service volume surge may reflect heightened awareness campaigns; not clinical epidemiological diagnosis.",
                priority="High",
                approval_status="Approved",
                action_taken="Camp approved and scheduled for Nov 28, 2026 (CAMP-2026-KM-001)",
                reviewed_by="Pranab Jyoti Deka (DPM Kamrup Metro)"
            ),
            PlanningRecommendation(
                recommendation_code="REC-2026-KM-002",
                district="Kamrup Metro",
                block="Sonapur",
                recommendation_type="Follow-up Tracking Mobilization",
                title="Strengthen Grassroots Follow-up Re-contact Mechanism in Sonapur",
                evidence="Follow-up completion rate dropped to 56.8% (down 32.5% from 84.2% baseline).",
                data_period_analyzed="Latest reporting cycle (Oct - Nov 2026)",
                resource_gap_identified="18 scheduled follow-ups remained overdue this cycle; single active counsellor at Sonapur SDH.",
                suggested_intervention="Equip local ASHA workers and community health officers (CHOs) in Sonapur with telephonic reminder lists.",
                expected_operational_benefit="Prevents loss to follow-up; restores completion rate above 80% benchmark.",
                limitations_and_uncertainty="Rural fringe telecom reception gaps may cause delayed logging rather than true patient dropout.",
                priority="Urgent",
                approval_status="Pending Approval"
            ),
            PlanningRecommendation(
                recommendation_code="REC-2026-BP-001",
                district="Barpeta",
                block="Barpeta Town",
                recommendation_type="Counsellor Redeployment",
                title="Temporary Tele-Counselling Support for FAAMC Psychiatric Unit",
                evidence="Caseload utilization at FAAMC reached 93.8% with 22 pending referrals awaiting intake triage.",
                data_period_analyzed="Current active registry and capacity audit (Nov 2026)",
                resource_gap_identified="2 active counsellors managing 240 client capacity; pending referral backlog ratio 11:1.",
                suggested_intervention="Provide 2 half-days per week remote tele-triage assistance from Barpeta Civil Hospital tele-counsellor.",
                expected_operational_benefit="Reduces referral intake lag from 16 days to under 6 days; stabilizes facility utilization.",
                limitations_and_uncertainty="Subject to inter-facility administrative approval by Barpeta DMHP coordinator.",
                priority="High",
                approval_status="Pending Approval"
            ),
            PlanningRecommendation(
                recommendation_code="REC-2026-BP-002",
                district="Barpeta",
                block="Sarbhog",
                recommendation_type="Outreach Camp",
                title="Tea Garden Community Mental Well-being Outreach in Sarbhog",
                evidence="Sarbhog reports declining follow-up rates (59.1%) alongside steady alcohol and somatic concern calls.",
                data_period_analyzed="Past 3 months (Aug - Oct 2026)",
                resource_gap_identified="Zero outreach camps conducted in Sarbhog in the preceding 90 days.",
                suggested_intervention="Conduct mobile outreach camp at Sarbhog Health Centre targeting tea garden labor colonies.",
                expected_operational_benefit="Direct outreach to underserved workers; de-stigmatization of mental wellness help-seeking.",
                limitations_and_uncertainty="Attendance dependent on tea garden work shift schedules and village elder coordination.",
                priority="Medium",
                approval_status="Approved",
                action_taken="Scheduled for Dec 10, 2026 (CAMP-2026-BP-002)",
                reviewed_by="Anamika Das (DPM Barpeta)"
            )
        ]
        db.add_all(planning_recs)
        db.commit()
        print(f"Created {len(planning_recs)} AI planning recommendation records")

        # 10. Seed Sample Data Ingestion Job Record
        ingestion_job = DataIngestionJob(
            filename="telemanas_assam_pilot_sample_v1.csv",
            uploaded_by="data.analyst.demo@example.org",
            upload_date=datetime.now(timezone.utc) - timedelta(days=2),
            total_rows=1050,
            valid_rows=1050,
            invalid_rows=0,
            duplicate_rows=0,
            missing_values_handled=14,
            status="Success",
            field_mappings='{"CallID": "record_code", "District": "district", "Block": "block", "Date": "record_date", "Category": "service_category", "Duration": "call_duration_seconds", "AgeGroup": "age_group", "Gender": "gender", "Urgency": "urgency_level"}',
            quality_report='{"completeness_score": 98.7, "duplicate_rate": 0.0, "format_compliance": 100.0, "notes": "De-identified Tele-MANAS pilot demonstration schema successfully mapped and validated."}',
            is_synthetic=True
        )
        db.add(ingestion_job)
        db.commit()
        print("Created sample synthetic Data Ingestion Job record")

        # 11. Seed Initial Audit Logs
        audit_events = [
            AuditLog(
                user_email="system.admin.demo@example.org",
                user_role="system_admin",
                action="SYSTEM_INIT",
                resource_type="Database",
                resource_id="mindcare_schema_v1",
                ip_address="127.0.0.1",
                details="Initial system deployment, role schemas and synthetic demonstration baseline initialized."
            ),
            AuditLog(
                user_email="data.analyst.demo@example.org",
                user_role="data_analyst",
                action="DATASET_IMPORT",
                resource_type="DataIngestionJob",
                resource_id="telemanas_assam_pilot_sample_v1.csv",
                ip_address="10.0.4.12",
                details="Batch imported 1,050 de-identified synthetic Tele-MANAS records for Kamrup Metro and Barpeta."
            ),
            AuditLog(
                user_email="kamrup.manager.demo@example.org",
                user_role="district_manager",
                action="RECOMMENDATION_APPROVAL",
                resource_type="PlanningRecommendation",
                resource_id="REC-2026-KM-001",
                ip_address="10.0.4.18",
                details="Approved AI recommendation for Dispur exam well-being camp; scheduled CAMP-2026-KM-001."
            )
        ]
        db.add_all(audit_events)
        db.commit()
        print(f"Created {len(audit_events)} governance audit log records")

        print("=" * 70)
        print("DATABASE SEEDING COMPLETED SUCCESSFULLY!")
        print("=" * 70)

    except Exception as e:
        db.rollback()
        print(f"Error during database seed: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()

