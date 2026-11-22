from typing import Any, Optional, Dict
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.audit import record_audit
from app.models.user import User
from app.api.deps import require_roles

router = APIRouter(prefix="/settings", tags=["System Configuration & Model Parameters"])

# Active operational configuration store (verified baseline configuration: Z=2.20, contamination=0.15)
_ACTIVE_SYSTEM_SETTINGS: Dict[str, Any] = {
    "z_score_threshold": 2.20,
    "isolation_forest_contamination": 0.15,
    "baseline_window_months": 6,
    "retention_period_months": 24,
    "consent_enforced": True,
    "active_model": "Z-Score (ddof=1, Bessel's correction, Z>=2.20) + Isolation Forest (contamination=0.15)",
    "dpdpa_alignment_notice": (
        "Privacy controls are designed for applicable DPDPA 2023 alignment and data minimization, "
        "and do not constitute certified compliance."
    )
}

def get_active_zscore_threshold() -> float:
    return float(_ACTIVE_SYSTEM_SETTINGS.get("z_score_threshold", 2.20))

def get_active_contamination() -> float:
    return float(_ACTIVE_SYSTEM_SETTINGS.get("isolation_forest_contamination", 0.15))

class SystemSettingsSchema(BaseModel):
    z_score_threshold: float = Field(..., ge=1.0, le=4.0)
    isolation_forest_contamination: float = Field(..., ge=0.01, le=0.30)
    baseline_window_months: int = Field(..., ge=3, le=24)
    retention_period_months: int = Field(..., ge=6, le=60)
    consent_enforced: bool
    active_model: Optional[str] = None
    dpdpa_alignment_notice: Optional[str] = None

class SystemSettingsUpdate(BaseModel):
    z_score_threshold: Optional[float] = Field(None, ge=1.0, le=4.0)
    isolation_forest_contamination: Optional[float] = Field(None, ge=0.01, le=0.30)
    baseline_window_months: Optional[int] = Field(None, ge=3, le=24)
    retention_period_months: Optional[int] = Field(None, ge=6, le=60)
    consent_enforced: Optional[bool] = None

@router.get("/", response_model=SystemSettingsSchema)
def get_system_settings(
    current_user: User = Depends(require_roles(["system_admin", "state_admin", "district_manager", "data_analyst", "counsellor"]))
) -> Any:
    """
    Returns current operational anomaly thresholds and DPDPA alignment policies.
    Synchronised with the active analytics engine.
    """
    return SystemSettingsSchema(**_ACTIVE_SYSTEM_SETTINGS)

@router.put("/", response_model=SystemSettingsSchema)
def update_system_settings(
    payload: SystemSettingsUpdate,
    request: Request,
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    """
    Updates operational anomaly thresholds and model parameters.
    Changes immediately affect subsequent AI anomaly detection and planning recommendation cycles.
    Appended to governance audit logs.
    """
    updated_fields = []

    if payload.z_score_threshold is not None:
        _ACTIVE_SYSTEM_SETTINGS["z_score_threshold"] = round(payload.z_score_threshold, 2)
        _ACTIVE_SYSTEM_SETTINGS["active_model"] = (
            f"Z-Score (ddof=1, Bessel's correction, Z>={_ACTIVE_SYSTEM_SETTINGS['z_score_threshold']}) + "
            f"Isolation Forest (contamination={_ACTIVE_SYSTEM_SETTINGS['isolation_forest_contamination']})"
        )
        updated_fields.append(f"Z-score threshold={_ACTIVE_SYSTEM_SETTINGS['z_score_threshold']}")

    if payload.isolation_forest_contamination is not None:
        _ACTIVE_SYSTEM_SETTINGS["isolation_forest_contamination"] = round(payload.isolation_forest_contamination, 2)
        updated_fields.append(f"contamination={_ACTIVE_SYSTEM_SETTINGS['isolation_forest_contamination']}")

    if payload.baseline_window_months is not None:
        _ACTIVE_SYSTEM_SETTINGS["baseline_window_months"] = payload.baseline_window_months
        updated_fields.append(f"baseline_window={payload.baseline_window_months}m")

    if payload.retention_period_months is not None:
        _ACTIVE_SYSTEM_SETTINGS["retention_period_months"] = payload.retention_period_months
        updated_fields.append(f"retention_period={payload.retention_period_months}m")

    if payload.consent_enforced is not None:
        _ACTIVE_SYSTEM_SETTINGS["consent_enforced"] = payload.consent_enforced
        updated_fields.append(f"consent_enforced={payload.consent_enforced}")

    # Record in audit log
    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="SYSTEM_SETTINGS_UPDATE",
        resource_type="SystemSettings",
        resource_id="active_runtime_config",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Operational parameters updated: {', '.join(updated_fields)}. Subsequent detection cycles synchronised."
    )

    return SystemSettingsSchema(**_ACTIVE_SYSTEM_SETTINGS)

