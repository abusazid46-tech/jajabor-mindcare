from datetime import datetime, timezone, date
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, Text
from app.core.database import Base

class PatternAlert(Base):
    """
    AI-detected anomalies, spikes in service requests, declining follow-up completion,
    and emerging capacity bottlenecks.
    Every alert includes explainable evidence and suggested administrative action.
    """
    __tablename__ = "pattern_alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_code = Column(String(50), unique=True, index=True, nullable=False)
    district = Column(String(100), index=True, nullable=False)
    block = Column(String(100), index=True, nullable=False)
    period_start = Column(Date, nullable=False)
    period_end = Column(Date, nullable=False)
    metric_name = Column(String(100), nullable=False)
    observed_value = Column(Float, nullable=False)
    baseline_value = Column(Float, nullable=False)
    magnitude_of_change = Column(Float, nullable=False)  # percentage, e.g. +42.5
    anomaly_score = Column(Float, nullable=False)        # Z-score or IF score
    severity = Column(String(30), default="Medium", index=True) # Low, Medium, High, Critical
    model_used = Column(String(100), nullable=False)
    explanation = Column(Text, nullable=False)
    suggested_action = Column(Text, nullable=False)
    review_status = Column(String(50), default="Pending Review", index=True)
    # Status: Pending Review, Acknowledged, Under Investigation, Resolved, Dismissed
    reviewed_by = Column(String(100), nullable=True)
    review_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

