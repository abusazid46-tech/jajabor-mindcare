from typing import Optional
from pydantic import BaseModel, ConfigDict
from datetime import date, datetime

class AlertResponse(BaseModel):
    id: int
    alert_code: str
    district: str
    block: str
    period_start: date
    period_end: date
    metric_name: str
    observed_value: float
    baseline_value: float
    magnitude_of_change: float
    anomaly_score: float
    severity: str
    model_used: str
    explanation: str
    suggested_action: str
    review_status: str
    reviewed_by: Optional[str] = None
    review_notes: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class AlertReviewRequest(BaseModel):
    review_status: str  # Acknowledged, Under Investigation, Resolved, Dismissed
    review_notes: Optional[str] = None

