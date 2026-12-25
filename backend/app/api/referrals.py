from typing import Any, List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.audit import record_audit
from app.models.referral import ReferralRecord
from app.models.user import User
from app.schemas.referral import ReferralCreate, ReferralUpdate, ReferralResponse
from app.api.deps import get_current_user, require_roles, verify_district_access

router = APIRouter(prefix="/referrals", tags=["Referral & Follow-Up Management"])

@router.get("/", response_model=List[ReferralResponse])
def list_referrals(
    district: Optional[str] = Query(None),
    block: Optional[str] = Query(None),
    referral_status: Optional[str] = Query(None),
    follow_up_status: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 300,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    effective_district = verify_district_access(current_user, district)
    query = db.query(ReferralRecord)

    if effective_district:
        query = query.filter(ReferralRecord.district == effective_district)
    if block:
        query = query.filter(ReferralRecord.block == block)
    if referral_status:
        query = query.filter(ReferralRecord.referral_status == referral_status)
    if follow_up_status:
        query = query.filter(ReferralRecord.follow_up_status == follow_up_status)

    return query.order_by(ReferralRecord.referral_date.desc()).offset(skip).limit(limit).all()

@router.get("/{referral_id}", response_model=ReferralResponse)
def get_referral(
    referral_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    record = db.query(ReferralRecord).filter(ReferralRecord.id == referral_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Referral record not found.")

    verify_district_access(current_user, record.district)
    return record

@router.post("/", response_model=ReferralResponse)
def create_referral(
    ref_in: ReferralCreate,
    request: Request,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "counsellor", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    verify_district_access(current_user, ref_in.district)
    
    count = db.query(ReferralRecord).count() + 1
    dist_prefix = "KM" if ref_in.district == "Kamrup Metro" else "BP"
    referral_code = f"REF-{dist_prefix}-{date.today().year}-{count:04d}"

    new_referral = ReferralRecord(
        referral_code=referral_code,
        pseudonym_id=ref_in.pseudonym_id,
        district=ref_in.district,
        block=ref_in.block,
        originating_service=ref_in.originating_service,
        destination_facility=ref_in.destination_facility,
        service_category=ref_in.service_category,
        referral_date=ref_in.referral_date,
        assigned_professional=ref_in.assigned_professional,
        referral_status="New",
        follow_up_due_date=ref_in.follow_up_due_date,
        follow_up_status="Pending",
        consent_recorded=ref_in.consent_recorded,
        professional_review_notes=ref_in.professional_review_notes
    )
    db.add(new_referral)
    db.commit()
    db.refresh(new_referral)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="REFERRAL_CREATE",
        resource_type="ReferralRecord",
        resource_id=new_referral.referral_code,
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Created referral record {new_referral.referral_code} with pseudonymous ID {new_referral.pseudonym_id}"
    )

    return new_referral

@router.put("/{referral_id}", response_model=ReferralResponse)
def update_referral(
    referral_id: int,
    ref_in: ReferralUpdate,
    request: Request,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "counsellor", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    record = db.query(ReferralRecord).filter(ReferralRecord.id == referral_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Referral record not found.")

    verify_district_access(current_user, record.district)

    for field, val in ref_in.model_dump(exclude_unset=True).items():
        setattr(record, field, val)

    db.commit()
    db.refresh(record)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="REFERRAL_UPDATE",
        resource_type="ReferralRecord",
        resource_id=record.referral_code,
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Updated referral {record.referral_code} status: {record.referral_status}, follow-up: {record.follow_up_status}"
    )

    return record

