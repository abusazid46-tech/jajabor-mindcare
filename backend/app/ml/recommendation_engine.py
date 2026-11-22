from typing import List, Dict, Any, Optional
from datetime import date
from sqlalchemy.orm import Session
from app.models.programme_data import AggregatedMonthlyMetric
from app.models.capacity import CounsellingCapacity
from app.models.referral import ReferralRecord
from app.models.recommendation import PlanningRecommendation

class ResourcePlanningEngine:
    """
    Explainable, rule-based and heuristics-assisted public-health recommendation engine.
    Synthesizes service demand, active counsellor capacity, referral backlog, and outreach coverage.
    
    SAFETY PRINCIPLE:
    This engine produces administrative decision-support proposals.
    It does NOT automatically allocate clinical personnel or prescribe treatments.
    All recommendations require human review and approval.
    """

    @staticmethod
    def evaluate_block_needs(
        db: Session,
        district: str,
        block: str
    ) -> List[Dict[str, Any]]:
        recommendations = []
        
        # 1. Fetch latest 3-6 months aggregated metrics
        metrics = (
            db.query(AggregatedMonthlyMetric)
            .filter(
                AggregatedMonthlyMetric.district == district,
                AggregatedMonthlyMetric.block == block
            )
            .order_by(AggregatedMonthlyMetric.year.desc(), AggregatedMonthlyMetric.month.desc())
            .limit(6)
            .all()
        )
        
        if not metrics:
            return recommendations

        latest_metric = metrics[0]
        recent_requests = [m.service_requests_count for m in metrics]
        avg_requests = sum(recent_requests) / len(recent_requests) if recent_requests else 0
        
        # 2. Fetch capacity records
        capacities = (
            db.query(CounsellingCapacity)
            .filter(
                CounsellingCapacity.district == district,
                CounsellingCapacity.block == block
            )
            .all()
        )
        total_active_counsellors = sum(c.active_counsellors for c in capacities)
        total_monthly_capacity = sum(c.monthly_client_capacity for c in capacities)
        avg_utilization = (
            sum(c.utilization_rate for c in capacities) / len(capacities)
            if capacities else 0.0
        )

        # 3. Check pending referrals and follow-up completion
        pending_referrals_count = (
            db.query(ReferralRecord)
            .filter(
                ReferralRecord.district == district,
                ReferralRecord.block == block,
                ReferralRecord.referral_status.in_(["New", "Pending Review", "Referred"])
            )
            .count()
        )
        
        followup_rate = (
            (latest_metric.followups_completed / latest_metric.followups_scheduled * 100.0)
            if latest_metric.followups_scheduled > 0 else 100.0
        )

        # RULE 1: High Demand + High Capacity Utilization -> Outreach Camp Recommendation
        if avg_utilization > 85.0 or (latest_metric.service_requests_count > 1.25 * avg_requests and avg_utilization > 75.0):
            recommendations.append({
                "district": district,
                "block": block,
                "recommendation_type": "Outreach Camp",
                "title": f"Mobilize Community Mental Wellness & Screening Camp in {block}",
                "evidence": (
                    f"Counselling facility utilization in {block} reached {avg_utilization:.1f}% in the latest period. "
                    f"Monthly service demand ({latest_metric.service_requests_count} interactions) exceeds 6-month average ({avg_requests:.1f})."
                ),
                "data_period_analyzed": f"Past 6 months (latest month: {latest_metric.month_str})",
                "resource_gap_identified": (
                    f"Facility caseload exceeds optimal 80% threshold. "
                    f"Only {total_active_counsellors} active counsellor(s) serving a monthly capacity limit of {total_monthly_capacity} clients."
                ),
                "suggested_intervention": (
                    f"Organize a multi-disciplinary community awareness and initial screening camp in {block} "
                    f"with DMHP mobile units to de-escalate facility congestion and provide early psychoeducation."
                ),
                "expected_operational_benefit": (
                    "Early identification of stress and adjustment concerns before clinical referral is needed; "
                    "projected reduction of facility walk-in strain by 15-20%."
                ),
                "limitations_and_uncertainty": (
                    "Telephonic service requests may represent seasonal fluctuations or heightened awareness following local events; "
                    "does not represent clinical epidemiological incidence."
                ),
                "priority": "High" if avg_utilization > 90 else "Medium"
            })

        # RULE 2: Declining Follow-up Completion Rate (<70%) -> Follow-up Protocol Intervention
        if followup_rate < 70.0 and latest_metric.followups_scheduled >= 5:
            recommendations.append({
                "district": district,
                "block": block,
                "recommendation_type": "Follow-up Tracking Mobilization",
                "title": f"Strengthen Grassroots Follow-up Re-contact Mechanism in {block}",
                "evidence": (
                    f"Follow-up completion rate has dropped to {followup_rate:.1f}% "
                    f"({latest_metric.followups_completed} completed of {latest_metric.followups_scheduled} scheduled)."
                ),
                "data_period_analyzed": f"Latest month: {latest_metric.month_str}",
                "resource_gap_identified": (
                    f"{latest_metric.followups_scheduled - latest_metric.followups_completed} scheduled follow-ups "
                    f"remained unverified or overdue this cycle."
                ),
                "suggested_intervention": (
                    f"Equip local ASHA workers and community health officers (CHOs) in {block} "
                    f"with reminder logs for home-based check-ins and telephonic reconnection."
                ),
                "expected_operational_benefit": (
                    "Prevents relapse and loss to follow-up among referred individuals; "
                    "improves continuity of care tracking."
                ),
                "limitations_and_uncertainty": (
                    "Under-reporting of follow-up completion may reflect telecommunication reachability challenges "
                    "in rural fringe blocks rather than patient discontinuation."
                ),
                "priority": "Urgent" if followup_rate < 55 else "High"
            })

        # RULE 3: Referral Backlog vs Counsellor Ratio -> Counsellor Redeployment Review
        if pending_referrals_count > 15 and total_active_counsellors <= 2:
            recommendations.append({
                "district": district,
                "block": block,
                "recommendation_type": "Counsellor Redeployment",
                "title": f"Review Counsellor Staffing Allocation for {block} Referral Destination",
                "evidence": (
                    f"{pending_referrals_count} pending referrals currently awaiting clinical intake/review "
                    f"against only {total_active_counsellors} active counsellor(s)."
                ),
                "data_period_analyzed": "Current active referral registry",
                "resource_gap_identified": (
                    f"Referral-to-counsellor ratio stands at {pending_referrals_count / max(1, total_active_counsellors):.1f}:1, "
                    f"creating average intake delays."
                ),
                "suggested_intervention": (
                    f"Consider temporary deputation or part-time tele-counselling support from District Mental Health Team "
                    f"to assist {block} facility with clearing pending intake triage."
                ),
                "expected_operational_benefit": (
                    "Reduces referral waiting times from initiation to first session; prevents escalation."
                ),
                "limitations_and_uncertainty": (
                    "Sanctioned post availability and district-wide personnel constraints may restrict physical deputation; "
                    "telephonic consultation bridging should be considered."
                ),
                "priority": "High"
            })

        return recommendations

