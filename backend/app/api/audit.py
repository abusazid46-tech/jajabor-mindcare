import math
from typing import Any, List, Optional
from datetime import datetime, time
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.models.audit_log import AuditLog
from app.models.user import User
from app.schemas.audit import AuditLogResponse, PaginatedAuditLogResponse
from app.api.deps import require_roles

router = APIRouter(prefix="/audit", tags=["Security & Governance Audit"])

LOCALHOST_IPS = {"127.0.0.1", "::1", "localhost", "testclient"}

@router.get("/", response_model=PaginatedAuditLogResponse)
def get_audit_logs(
    search: Optional[str] = Query(None, description="Search keyword in action, details, user_email, resource_type"),
    action: Optional[str] = Query(None, description="Filter by exact audited action"),
    role: Optional[str] = Query(None, description="Filter by actor role"),
    start_date: Optional[str] = Query(None, description="YYYY-MM-DD format"),
    end_date: Optional[str] = Query(None, description="YYYY-MM-DD format"),
    source_origin: Optional[str] = Query(None, description="'localhost' or 'external'"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    """
    Append-only governance and security audit activity trail.
    Records are protected server-side; NO modification or deletion endpoints exist.
    Distinguishes localhost test suite executions from network/external client actions.
    """
    query = db.query(AuditLog)

    # 1. Search filter
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                AuditLog.action.ilike(term),
                AuditLog.details.ilike(term),
                AuditLog.user_email.ilike(term),
                AuditLog.resource_type.ilike(term),
                AuditLog.resource_id.ilike(term)
            )
        )

    # 2. Action filter
    if action and action.strip():
        query = query.filter(AuditLog.action == action.strip())

    # 3. Role filter
    if role and role.strip():
        query = query.filter(AuditLog.user_role == role.strip())

    # 4. Date range filters
    if start_date:
        try:
            start_dt = datetime.strptime(start_date, "%Y-%m-%d")
            query = query.filter(AuditLog.timestamp >= start_dt)
        except ValueError:
            pass

    if end_date:
        try:
            end_dt = datetime.combine(datetime.strptime(end_date, "%Y-%m-%d"), time.max)
            query = query.filter(AuditLog.timestamp <= end_dt)
        except ValueError:
            pass

    # 5. Localhost vs External Origin filter
    if source_origin:
        src = source_origin.lower().strip()
        if src == "localhost":
            query = query.filter(
                or_(
                    AuditLog.ip_address.in_(list(LOCALHOST_IPS)),
                    AuditLog.ip_address == None
                )
            )
        elif src == "external":
            query = query.filter(
                AuditLog.ip_address != None,
                ~AuditLog.ip_address.in_(list(LOCALHOST_IPS))
            )

    total_records = query.count()
    total_pages = max(1, math.ceil(total_records / page_size))
    offset = (page - 1) * page_size

    logs = query.order_by(AuditLog.timestamp.desc()).offset(offset).limit(page_size).all()

    # Enrich with client origin classification
    items = []
    for log in logs:
        ip = (log.ip_address or "").strip()
        is_local = (ip in LOCALHOST_IPS) or (not ip)
        origin_label = "Localhost Test Agent" if is_local else "External / Network Client"

        items.append(
            AuditLogResponse(
                id=log.id,
                timestamp=log.timestamp,
                user_id=log.user_id,
                user_email=log.user_email,
                user_role=log.user_role,
                action=log.action,
                resource_type=log.resource_type,
                resource_id=log.resource_id,
                ip_address=log.ip_address,
                details=log.details,
                client_origin=origin_label
            )
        )

    return PaginatedAuditLogResponse(
        items=items,
        total=total_records,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )
