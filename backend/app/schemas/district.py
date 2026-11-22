from typing import List, Optional
from pydantic import BaseModel

class BlockDetail(BaseModel):
    block: str
    service_requests: int
    active_counsellors: int
    capacity_utilization: float
    camps_held: int
    pending_referrals: int
    followup_completion_rate: float
    status: str

class DistrictDetail(BaseModel):
    district: str
    total_requests: int
    counselling_capacity: int
    active_counsellors: int
    utilization_rate: float
    referral_completion_rate: float
    followup_completion_rate: float
    outreach_camps_count: int
    outreach_reach_count: int
    risk_level: str  # Attention Required, Moderate Strain, Normal
    blocks: List[BlockDetail]

class DistrictComparisonResponse(BaseModel):
    districts: List[DistrictDetail]
    disclaimer: str

