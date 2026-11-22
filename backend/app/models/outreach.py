from datetime import datetime, timezone, date
from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, Text
from app.core.database import Base

class OutreachCamp(Base):
    """
    Mental-health awareness camps and mobile outreach sessions.
    Supports AI-recommended outreach generation and manual managerial planning.
    """
    __tablename__ = "outreach_camps"

    id = Column(Integer, primary_key=True, index=True)
    camp_code = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    district = Column(String(100), index=True, nullable=False)
    block = Column(String(100), index=True, nullable=False)
    target_village_area = Column(String(255), nullable=False)
    scheduled_date = Column(Date, index=True, nullable=False)
    target_audience = Column(String(100), nullable=False)  # Youth & Students, Tea Garden Communities, Rural Women, Elderly
    focus_topic = Column(String(255), nullable=False)      # Stress Management, Alcohol Harm Reduction, Postpartum Wellness
    status = Column(String(50), default="Planned")        # Planned, Approved, Completed, Cancelled, Rescheduled
    assigned_counsellors_count = Column(Integer, default=2)
    expected_beneficiaries = Column(Integer, default=150)
    actual_beneficiaries = Column(Integer, default=0)
    proposed_by_ai = Column(Boolean, default=False)
    ai_recommendation_id = Column(Integer, nullable=True)
    approval_status = Column(String(50), default="Approved")  # Draft, Pending Approval, Approved, Rejected, Modified
    approved_by = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

