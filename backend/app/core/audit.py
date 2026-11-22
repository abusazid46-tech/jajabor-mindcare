from typing import Optional
from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog

def record_audit(
    db: Session,
    user_email: str,
    user_role: str,
    action: str,
    resource_type: str,
    resource_id: Optional[str] = None,
    user_id: Optional[int] = None,
    ip_address: Optional[str] = None,
    details: Optional[str] = None
) -> AuditLog:
    """
    Standardized audit trail recorder for accountability and governance compliance.
    """
    log_entry = AuditLog(
        user_id=user_id,
        user_email=user_email,
        user_role=user_role,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        details=details
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry

