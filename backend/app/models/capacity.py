from datetime import datetime, timezone, date
from sqlalchemy import Column, Integer, String, Float, Date, DateTime
from app.core.database import Base

class CounsellingCapacity(Base):
    """
    Facility and block-level counselling capacity, sanctioned personnel, active personnel,
    and utilization metrics.
    """
    __tablename__ = "counselling_capacities"

    id = Column(Integer, primary_key=True, index=True)
    district = Column(String(100), index=True, nullable=False)
    block = Column(String(100), index=True, nullable=False)
    facility_name = Column(String(255), nullable=False)
    facility_type = Column(String(100), nullable=False)  # Tertiary Hospital, District Hospital, Sub-District Hospital, CHC, Tele-MANAS Cell
    sanctioned_counsellors = Column(Integer, default=1)
    active_counsellors = Column(Integer, default=1)
    monthly_client_capacity = Column(Integer, default=100)
    current_active_caseload = Column(Integer, default=0)
    utilization_rate = Column(Float, default=0.0)  # percentage
    status = Column(String(50), default="Optimal")  # Optimal, Moderate Strain, Overloaded, Underutilized
    contact_email = Column(String(100), nullable=True)
    last_audit_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

