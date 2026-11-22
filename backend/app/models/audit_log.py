from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text
from app.core.database import Base

class AuditLog(Base):
    """
    Audit log enforcing accountability, compliance with DPDPA 2023 principles,
    and tracking of all sensitive actions.
    """
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    user_id = Column(Integer, nullable=True)
    user_email = Column(String(255), nullable=False, index=True)
    user_role = Column(String(50), nullable=False)
    action = Column(String(100), nullable=False, index=True)
    # Actions: LOGIN, LOGOUT, DATASET_IMPORT, DATA_ACCESS, REFERRAL_CREATE, REFERRAL_UPDATE,
    # REPORT_EXPORT, RECOMMENDATION_APPROVAL, ALERT_REVIEW, USER_MANAGEMENT, SYSTEM_SETTINGS
    resource_type = Column(String(100), nullable=False)
    resource_id = Column(String(100), nullable=True)
    ip_address = Column(String(50), nullable=True)
    details = Column(Text, nullable=True)

