from datetime import datetime, timezone, date
from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, Text
from app.core.database import Base

class ReferralRecord(Base):
    """
    Coordination of referrals to clinical facilities or designated counsellors.
    Strict privacy safeguards: Anonymous/pseudonymous identifiers, role-based visibility.
    """
    __tablename__ = "referral_records"

    id = Column(Integer, primary_key=True, index=True)
    referral_code = Column(String(50), unique=True, index=True, nullable=False)
    pseudonym_id = Column(String(50), index=True, nullable=False)  # PSEUDO-AS-XXXX
    district = Column(String(100), index=True, nullable=False)
    block = Column(String(100), index=True, nullable=False)
    originating_service = Column(String(100), nullable=False)     # Tele-MANAS, Outreach Camp, PHC
    destination_facility = Column(String(255), nullable=False)    # e.g. GMCH Psychiatric OPD, Barpeta Civil Hospital
    service_category = Column(String(100), nullable=False)
    referral_date = Column(Date, index=True, nullable=False)
    assigned_professional = Column(String(100), nullable=False)
    referral_status = Column(String(50), default="New", index=True)
    # Statuses: New, Pending Review, Referred, Follow-up Scheduled, Follow-up Completed, Closed
    follow_up_due_date = Column(Date, nullable=False)
    follow_up_status = Column(String(50), default="Pending", index=True)
    # Follow-up statuses: Pending, In Progress, Completed, Overdue, Discontinued
    follow_up_notes = Column(Text, nullable=True)
    professional_review_notes = Column(Text, nullable=True)
    consent_recorded = Column(Boolean, default=True)
    last_contact_date = Column(Date, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

