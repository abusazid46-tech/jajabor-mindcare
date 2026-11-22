from datetime import datetime, timezone, date
from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, Float
from app.core.database import Base

class ProgrammeRecord(Base):
    """
    Represents an individual de-identified programme contact interaction
    (e.g. Tele-MANAS helpline interaction, DMHP outreach intake).
    Note: Does NOT contain personal identifiers, clinical diagnoses, or clinical prescriptions.
    """
    __tablename__ = "programme_records"

    id = Column(Integer, primary_key=True, index=True)
    record_code = Column(String(50), unique=True, index=True, nullable=False)
    district = Column(String(100), index=True, nullable=False)
    block = Column(String(100), index=True, nullable=False)
    record_date = Column(Date, index=True, nullable=False)
    service_category = Column(String(100), index=True, nullable=False)
    call_duration_seconds = Column(Integer, default=300)
    repeat_caller = Column(Boolean, default=False)
    age_group = Column(String(30), nullable=False)  # 15-24, 25-44, 45-64, 65+
    gender = Column(String(30), nullable=False)     # Female, Male, Other, Undisclosed
    referral_needed = Column(Boolean, default=False)
    urgency_level = Column(String(50), default="Routine Informational")
    source_dataset = Column(String(100), default="Tele-MANAS Synthetic Ingestion")
    is_synthetic = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class AggregatedMonthlyMetric(Base):
    """
    Monthly aggregated indicators at district and block levels for longitudinal trend analysis.
    """
    __tablename__ = "aggregated_monthly_metrics"

    id = Column(Integer, primary_key=True, index=True)
    district = Column(String(100), index=True, nullable=False)
    block = Column(String(100), index=True, nullable=False)
    year = Column(Integer, index=True, nullable=False)
    month = Column(Integer, index=True, nullable=False)
    month_str = Column(String(20), index=True, nullable=False)  # "2024-01"
    service_requests_count = Column(Integer, default=0)
    counselling_sessions_held = Column(Integer, default=0)
    referrals_initiated = Column(Integer, default=0)
    referrals_completed = Column(Integer, default=0)
    followups_scheduled = Column(Integer, default=0)
    followups_completed = Column(Integer, default=0)
    active_counsellors = Column(Integer, default=0)
    outreach_camps_held = Column(Integer, default=0)
    camp_participants_reached = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

