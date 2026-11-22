from typing import Optional
from pydantic import BaseModel, ConfigDict
from datetime import date, datetime

class OutreachCampBase(BaseModel):
    title: str
    district: str
    block: str
    target_village_area: str
    scheduled_date: date
    target_audience: str
    focus_topic: str
    assigned_counsellors_count: int = 2
    expected_beneficiaries: int = 150
    notes: Optional[str] = None

class OutreachCampCreate(OutreachCampBase):
    pass

class OutreachCampUpdate(BaseModel):
    title: Optional[str] = None
    scheduled_date: Optional[date] = None
    status: Optional[str] = None
    approval_status: Optional[str] = None
    assigned_counsellors_count: Optional[int] = None
    expected_beneficiaries: Optional[int] = None
    actual_beneficiaries: Optional[int] = None
    notes: Optional[str] = None

class OutreachCampResponse(OutreachCampBase):
    id: int
    camp_code: str
    status: str
    actual_beneficiaries: int
    proposed_by_ai: bool
    ai_recommendation_id: Optional[int] = None
    approval_status: str
    approved_by: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class RecommendationResponse(BaseModel):
    id: int
    recommendation_code: str
    district: str
    block: str
    recommendation_type: str
    title: str
    evidence: str
    data_period_analyzed: str
    resource_gap_identified: str
    suggested_intervention: str
    expected_operational_benefit: str
    limitations_and_uncertainty: str
    priority: str
    approval_status: str
    action_taken: Optional[str] = None
    reviewed_by: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class RecommendationActionRequest(BaseModel):
    approval_status: str  # Approved, Rejected, Modified
    action_taken: Optional[str] = None

