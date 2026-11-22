from typing import Optional
from pydantic import BaseModel, ConfigDict
from datetime import date, datetime

class ReferralCreate(BaseModel):
    pseudonym_id: str
    district: str
    block: str
    originating_service: str
    destination_facility: str
    service_category: str
    referral_date: date
    assigned_professional: str
    follow_up_due_date: date
    consent_recorded: bool = True
    professional_review_notes: Optional[str] = None

class ReferralUpdate(BaseModel):
    destination_facility: Optional[str] = None
    assigned_professional: Optional[str] = None
    referral_status: Optional[str] = None
    follow_up_due_date: Optional[date] = None
    follow_up_status: Optional[str] = None
    follow_up_notes: Optional[str] = None
    professional_review_notes: Optional[str] = None
    last_contact_date: Optional[date] = None

class ReferralResponse(BaseModel):
    id: int
    referral_code: str
    pseudonym_id: str
    district: str
    block: str
    originating_service: str
    destination_facility: str
    service_category: str
    referral_date: date
    assigned_professional: str
    referral_status: str
    follow_up_due_date: date
    follow_up_status: str
    follow_up_notes: Optional[str] = None
    professional_review_notes: Optional[str] = None
    consent_recorded: bool
    last_contact_date: Optional[date] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

