from typing import List, Optional, Dict, Any
from pydantic import BaseModel

class DashboardSummaryMetrics(BaseModel):
    total_records_analysed: int
    counselling_requests: int
    pending_referrals: int
    completed_referrals: int
    followup_completion_rate: float
    total_counsellors_active: int
    total_counselling_capacity: int
    capacity_utilization_rate: float
    outreach_camps_completed: int
    outreach_beneficiaries: int
    active_alerts_count: int
    pending_recommendations_count: int

class TrendPoint(BaseModel):
    period: str  # e.g. "2024-01" or "Jan 2024"
    requests: int
    referrals_initiated: int
    referrals_completed: int
    followups_completed: int
    active_counsellors: int

class CategoryDistribution(BaseModel):
    category: str
    count: int
    percentage: float

class DistrictSummary(BaseModel):
    district: str
    total_requests: int
    active_counsellors: int
    capacity_utilization: float
    pending_referrals: int
    completed_referrals: int
    followup_rate: float
    alerts_count: int

class DashboardResponse(BaseModel):
    summary: DashboardSummaryMetrics
    trends: List[TrendPoint]
    category_distribution: List[CategoryDistribution]
    district_comparison: List[DistrictSummary]
    disclaimer: str

