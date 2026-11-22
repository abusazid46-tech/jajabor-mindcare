from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.config import settings
from app.models.programme_data import ProgrammeRecord, AggregatedMonthlyMetric
from app.models.capacity import CounsellingCapacity
from app.models.referral import ReferralRecord
from app.models.outreach import OutreachCamp
from app.models.alert import PatternAlert
from app.models.user import User
from app.schemas.district import DistrictComparisonResponse, DistrictDetail, BlockDetail
from app.api.deps import get_current_user, verify_district_access

router = APIRouter(prefix="/districts", tags=["District Intelligence"])

@router.get("/", response_model=DistrictComparisonResponse)
def get_all_districts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    districts_list = (
        [current_user.district]
        if current_user.role == "district_manager" and current_user.district
        else settings.PILOT_DISTRICTS
    )

    district_details = []
    for dist in districts_list:
        detail = build_district_detail(db, dist)
        district_details.append(detail)

    return DistrictComparisonResponse(
        districts=district_details,
        disclaimer=settings.DATA_DISCLAIMER
    )

@router.get("/{district_name}", response_model=DistrictDetail)
def get_district_by_name(
    district_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    verify_district_access(current_user, district_name)
    return build_district_detail(db, district_name)

def build_district_detail(db: Session, district_name: str) -> DistrictDetail:
    # Service requests
    total_reqs = db.query(ProgrammeRecord).filter(ProgrammeRecord.district == district_name).count()
    
    # Capacities
    capacities = db.query(CounsellingCapacity).filter(CounsellingCapacity.district == district_name).all()
    active_couns = sum(c.active_counsellors for c in capacities)
    tot_capacity = sum(c.monthly_client_capacity for c in capacities)
    caseload = sum(c.current_active_caseload for c in capacities)
    utilization = round((caseload / tot_capacity * 100.0), 1) if tot_capacity > 0 else 0.0

    # Referrals
    total_refs = db.query(ReferralRecord).filter(ReferralRecord.district == district_name).count()
    comp_refs = db.query(ReferralRecord).filter(
        ReferralRecord.district == district_name,
        ReferralRecord.referral_status.in_(["Follow-up Completed", "Closed"])
    ).count()
    ref_rate = round((comp_refs / total_refs * 100.0), 1) if total_refs > 0 else 75.0

    comp_fu = db.query(ReferralRecord).filter(
        ReferralRecord.district == district_name,
        ReferralRecord.follow_up_status == "Completed"
    ).count()
    fu_rate = round((comp_fu / total_refs * 100.0), 1) if total_refs > 0 else 80.0

    # Outreach
    camps = db.query(OutreachCamp).filter(OutreachCamp.district == district_name).all()
    camps_count = len(camps)
    reach_count = sum(c.expected_beneficiaries for c in camps)

    # Risk level calculation
    if utilization > 88.0 or fu_rate < 65.0:
        risk_level = "Attention Required"
    elif utilization > 75.0 or fu_rate < 75.0:
        risk_level = "Moderate Strain"
    else:
        risk_level = "Normal"

    # Blocks breakdown
    block_names = set(c.block for c in capacities)
    # Also include any blocks in ProgrammeRecord
    pr_blocks = db.query(ProgrammeRecord.block).filter(ProgrammeRecord.district == district_name).distinct().all()
    for b in pr_blocks:
        block_names.add(b[0])

    blocks_detail = []
    for blk in sorted(list(block_names)):
        blk_reqs = db.query(ProgrammeRecord).filter(
            ProgrammeRecord.district == district_name,
            ProgrammeRecord.block == blk
        ).count()

        blk_caps = [c for c in capacities if c.block == blk]
        blk_couns = sum(c.active_counsellors for c in blk_caps)
        blk_cap_tot = sum(c.monthly_client_capacity for c in blk_caps)
        blk_case = sum(c.current_active_caseload for c in blk_caps)
        blk_util = round((blk_case / blk_cap_tot * 100.0), 1) if blk_cap_tot > 0 else 0.0

        blk_camps = len([c for c in camps if c.block == blk])
        blk_pending_refs = db.query(ReferralRecord).filter(
            ReferralRecord.district == district_name,
            ReferralRecord.block == blk,
            ReferralRecord.referral_status.in_(["New", "Pending Review", "Referred"])
        ).count()

        blk_tot_refs = db.query(ReferralRecord).filter(
            ReferralRecord.district == district_name,
            ReferralRecord.block == blk
        ).count()
        blk_fu_comp = db.query(ReferralRecord).filter(
            ReferralRecord.district == district_name,
            ReferralRecord.block == blk,
            ReferralRecord.follow_up_status == "Completed"
        ).count()
        blk_fu_rate = round((blk_fu_comp / blk_tot_refs * 100.0), 1) if blk_tot_refs > 0 else 82.0

        status = "Optimal"
        if blk_util > 90.0 or blk_fu_rate < 60.0:
            status = "High Strain"
        elif blk_util > 80.0 or blk_fu_rate < 72.0:
            status = "Moderate Strain"

        blocks_detail.append(BlockDetail(
            block=blk,
            service_requests=blk_reqs,
            active_counsellors=blk_couns,
            capacity_utilization=blk_util,
            camps_held=blk_camps,
            pending_referrals=blk_pending_refs,
            followup_completion_rate=blk_fu_rate,
            status=status
        ))

    return DistrictDetail(
        district=district_name,
        total_requests=total_reqs,
        counselling_capacity=tot_capacity,
        active_counsellors=active_couns,
        utilization_rate=utilization,
        referral_completion_rate=ref_rate,
        followup_completion_rate=fu_rate,
        outreach_camps_count=camps_count,
        outreach_reach_count=reach_count,
        risk_level=risk_level,
        blocks=blocks_detail
    )

