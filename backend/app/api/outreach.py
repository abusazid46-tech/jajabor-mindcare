from typing import Any, List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.audit import record_audit
from app.models.outreach import OutreachCamp
from app.models.recommendation import PlanningRecommendation
from app.models.programme_data import AggregatedMonthlyMetric
from app.models.user import User
from app.schemas.outreach import (
    OutreachCampCreate, OutreachCampUpdate, OutreachCampResponse,
    RecommendationResponse, RecommendationActionRequest
)
from app.api.deps import get_current_user, require_roles, verify_district_access
from app.ml.recommendation_engine import ResourcePlanningEngine

router = APIRouter(prefix="/outreach", tags=["Outreach & Resource Planning"])

@router.get("/camps", response_model=List[OutreachCampResponse])
def list_camps(
    district: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    approval_status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    effective_district = verify_district_access(current_user, district)
    query = db.query(OutreachCamp)
    if effective_district:
        query = query.filter(OutreachCamp.district == effective_district)
    if status:
        query = query.filter(OutreachCamp.status == status)
    if approval_status:
        query = query.filter(OutreachCamp.approval_status == approval_status)

    return query.order_by(OutreachCamp.scheduled_date.asc()).all()

@router.post("/camps", response_model=OutreachCampResponse)
def create_camp(
    camp_in: OutreachCampCreate,
    request: Request,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    verify_district_access(current_user, camp_in.district)
    
    count = db.query(OutreachCamp).count() + 1
    dist_prefix = "KM" if camp_in.district == "Kamrup Metro" else "BP"
    camp_code = f"CAMP-{date.today().year}-{dist_prefix}-{count:03d}"

    new_camp = OutreachCamp(
        camp_code=camp_code,
        title=camp_in.title,
        district=camp_in.district,
        block=camp_in.block,
        target_village_area=camp_in.target_village_area,
        scheduled_date=camp_in.scheduled_date,
        target_audience=camp_in.target_audience,
        focus_topic=camp_in.focus_topic,
        status="Planned",
        assigned_counsellors_count=camp_in.assigned_counsellors_count,
        expected_beneficiaries=camp_in.expected_beneficiaries,
        notes=camp_in.notes,
        approval_status="Approved" if current_user.role in ["state_admin", "district_manager"] else "Draft",
        approved_by=f"{current_user.full_name} ({current_user.role})"
    )
    db.add(new_camp)
    db.commit()
    db.refresh(new_camp)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="OUTREACH_CAMP_CREATE",
        resource_type="OutreachCamp",
        resource_id=new_camp.camp_code,
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Created outreach camp {new_camp.camp_code} in {new_camp.district} - {new_camp.block}"
    )

    return new_camp

@router.put("/camps/{camp_id}", response_model=OutreachCampResponse)
def update_camp(
    camp_id: int,
    camp_in: OutreachCampUpdate,
    request: Request,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "counsellor", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    camp = db.query(OutreachCamp).filter(OutreachCamp.id == camp_id).first()
    if not camp:
        raise HTTPException(status_code=404, detail="Outreach camp record not found.")

    verify_district_access(current_user, camp.district)

    for field, val in camp_in.model_dump(exclude_unset=True).items():
        setattr(camp, field, val)

    if camp_in.approval_status == "Approved":
        camp.approved_by = f"{current_user.full_name} ({current_user.role})"

    db.commit()
    db.refresh(camp)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="OUTREACH_CAMP_UPDATE",
        resource_type="OutreachCamp",
        resource_id=camp.camp_code,
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Updated outreach camp {camp.camp_code} details."
    )

    return camp

@router.get("/recommendations", response_model=List[RecommendationResponse])
def list_recommendations(
    district: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    approval_status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    effective_district = verify_district_access(current_user, district)
    query = db.query(PlanningRecommendation)
    if effective_district:
        query = query.filter(PlanningRecommendation.district == effective_district)
    if priority:
        query = query.filter(PlanningRecommendation.priority == priority)
    if approval_status:
        query = query.filter(PlanningRecommendation.approval_status == approval_status)

    return query.order_by(PlanningRecommendation.created_at.desc()).all()

@router.post("/recommendations/generate")
def generate_recommendations(
    request: Request,
    district: Optional[str] = None,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    """
    Runs the multi-factor rule-based planning engine to generate evidence-backed
    recommendations for camps, follow-up tracking, and counsellor support.
    """
    effective_district = verify_district_access(current_user, district)
    target_districts = [effective_district] if effective_district else ["Kamrup Metro", "Barpeta"]

    created_count = 0
    today = date.today()

    for dist in target_districts:
        blocks = db.query(AggregatedMonthlyMetric.block).filter(
            AggregatedMonthlyMetric.district == dist
        ).distinct().all()

        for (blk,) in blocks:
            recs = ResourcePlanningEngine.evaluate_block_needs(db, dist, blk)
            for r in recs:
                # Check duplicate pending recommendation
                existing = db.query(PlanningRecommendation).filter(
                    PlanningRecommendation.district == dist,
                    PlanningRecommendation.block == blk,
                    PlanningRecommendation.recommendation_type == r["recommendation_type"],
                    PlanningRecommendation.approval_status == "Pending Approval"
                ).first()

                if not existing:
                    count = db.query(PlanningRecommendation).count() + 1
                    dist_code = "KM" if dist == "Kamrup Metro" else "BP"
                    rec_code = f"REC-{today.year}-{dist_code}-{count:03d}"
                    new_rec = PlanningRecommendation(
                        recommendation_code=rec_code,
                        **r
                    )
                    db.add(new_rec)
                    created_count += 1

    db.commit()

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="RECOMMENDATION_ENGINE_RUN",
        resource_type="PlanningRecommendation",
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Generated {created_count} new planning recommendations across {target_districts}."
    )

    return {
        "status": "success",
        "recommendations_generated": created_count,
        "message": f"Planning engine processed all blocks. {created_count} new recommendations submitted for managerial review."
    }

@router.put("/recommendations/{rec_id}/action", response_model=RecommendationResponse)
def act_on_recommendation(
    rec_id: int,
    action_in: RecommendationActionRequest,
    request: Request,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    rec = db.query(PlanningRecommendation).filter(PlanningRecommendation.id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation record not found.")

    verify_district_access(current_user, rec.district)

    rec.approval_status = action_in.approval_status
    if action_in.action_taken:
        rec.action_taken = action_in.action_taken
    rec.reviewed_by = f"{current_user.full_name} ({current_user.role})"

    # If approved and it is an Outreach Camp recommendation, optionally auto-stage camp draft
    if action_in.approval_status == "Approved" and rec.recommendation_type == "Outreach Camp":
        camp_exists = db.query(OutreachCamp).filter(OutreachCamp.ai_recommendation_id == rec.id).first()
        if not camp_exists:
            count = db.query(OutreachCamp).count() + 1
            dist_prefix = "KM" if rec.district == "Kamrup Metro" else "BP"
            camp_code = f"CAMP-{date.today().year}-{dist_prefix}-{count:03d}"
            staged_camp = OutreachCamp(
                camp_code=camp_code,
                title=f"AI-Proposed: {rec.title}",
                district=rec.district,
                block=rec.block,
                target_village_area=f"{rec.block} Central Community Centre",
                scheduled_date=date.today() + date.resolution * 14,
                target_audience="General Public & Youth",
                focus_topic="Mental Health Awareness & Early Screening",
                status="Approved",
                assigned_counsellors_count=2,
                expected_beneficiaries=150,
                proposed_by_ai=True,
                ai_recommendation_id=rec.id,
                approval_status="Approved",
                approved_by=f"{current_user.full_name} ({current_user.role})",
                notes=f"Auto-staged from approved recommendation {rec.recommendation_code}."
            )
            db.add(staged_camp)

    db.commit()
    db.refresh(rec)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="RECOMMENDATION_DECISION",
        resource_type="PlanningRecommendation",
        resource_id=rec.recommendation_code,
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Decided on recommendation {rec.recommendation_code}: {rec.approval_status}"
    )

    return rec

