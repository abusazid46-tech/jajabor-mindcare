from typing import Any, List, Optional
from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from sqlalchemy import func
import pandas as pd
from app.core.database import get_db
from app.core.audit import record_audit
from app.models.alert import PatternAlert
from app.models.programme_data import AggregatedMonthlyMetric, ProgrammeRecord
from app.models.capacity import CounsellingCapacity
from app.models.user import User
from app.schemas.alert import AlertResponse, AlertReviewRequest
from app.api.deps import get_current_user, require_roles, verify_district_access
from app.ml.anomaly_detection import AnomalyDetector
from app.api.settings import get_active_zscore_threshold

router = APIRouter(prefix="/alerts", tags=["AI Pattern Detection"])

@router.get("/", response_model=List[AlertResponse])
def list_alerts(
    district: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    review_status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    effective_district = verify_district_access(current_user, district)
    query = db.query(PatternAlert)
    
    if effective_district:
        query = query.filter(PatternAlert.district == effective_district)
    if severity:
        query = query.filter(PatternAlert.severity == severity)
    if review_status:
        query = query.filter(PatternAlert.review_status == review_status)

    return query.order_by(PatternAlert.created_at.desc()).all()

@router.post("/run-detection")
def trigger_anomaly_detection(
    request: Request,
    district: Optional[str] = None,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "data_analyst", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    """
    Executes AI statistical anomaly detection (Z-Score + Isolation Forest) across
    all blocks to identify surges, capacity bottlenecks, and declining follow-up rates.
    """
    effective_district = verify_district_access(current_user, district)
    districts = [effective_district] if effective_district else ["Kamrup Metro", "Barpeta"]
    
    new_alerts_created = 0
    today = date.today()
    active_threshold = get_active_zscore_threshold()

    for dist in districts:
        # Get all distinct blocks
        blocks = db.query(AggregatedMonthlyMetric.block).filter(
            AggregatedMonthlyMetric.district == dist
        ).distinct().all()

        for (blk,) in blocks:
            # 1. Fetch monthly history for service requests
            metrics = (
                db.query(AggregatedMonthlyMetric)
                .filter(
                    AggregatedMonthlyMetric.district == dist,
                    AggregatedMonthlyMetric.block == blk
                )
                .order_by(AggregatedMonthlyMetric.year.asc(), AggregatedMonthlyMetric.month.asc())
                .all()
            )

            if len(metrics) >= 4:
                req_series = [float(m.service_requests_count) for m in metrics]
                z_res = AnomalyDetector.detect_zscore_anomalies(req_series, threshold=active_threshold)

                if z_res and z_res[0]["is_anomaly"]:
                    item = z_res[0]
                    # Check if an active alert already exists for this block/metric
                    existing = db.query(PatternAlert).filter(
                        PatternAlert.district == dist,
                        PatternAlert.block == blk,
                        PatternAlert.metric_name == "Programme Service Request Volume",
                        PatternAlert.review_status.in_(["Pending Review", "Under Investigation"])
                    ).first()

                    if not existing:
                        alert_dict = AnomalyDetector.generate_explainable_alert(
                            district=dist,
                            block=blk,
                            metric_name="Programme Service Request Volume",
                            observed=item["observed"],
                            baseline=item["baseline"],
                            pct_change=item["pct_change"],
                            score=item["z_score"],
                            model_name=f"Z-Score Time-Series Detector (z={item['z_score']}, threshold={active_threshold})"
                        )
                        alert_code = f"ALT-{today.year}-{'KM' if dist == 'Kamrup Metro' else 'BP'}-{db.query(PatternAlert).count() + 1:04d}"
                        new_alert = PatternAlert(
                            alert_code=alert_code,
                            period_start=today - timedelta(days=45),
                            period_end=today,
                            **alert_dict
                        )
                        db.add(new_alert)
                        new_alerts_created += 1

                # 2. Check follow-up rate trend
                latest_m = metrics[-1]
                fu_rate = (
                    (latest_m.followups_completed / latest_m.followups_scheduled * 100.0)
                    if latest_m.followups_scheduled > 0 else 100.0
                )
                hist_fu_rates = [
                    (m.followups_completed / m.followups_scheduled * 100.0)
                    for m in metrics[:-1] if m.followups_scheduled > 0
                ]
                baseline_fu = sum(hist_fu_rates) / len(hist_fu_rates) if hist_fu_rates else 85.0

                if fu_rate < 65.0 and baseline_fu >= 75.0:
                    pct_change = ((fu_rate - baseline_fu) / baseline_fu) * 100.0
                    existing = db.query(PatternAlert).filter(
                        PatternAlert.district == dist,
                        PatternAlert.block == blk,
                        PatternAlert.metric_name == "Follow-up Completion Rate",
                        PatternAlert.review_status.in_(["Pending Review", "Under Investigation"])
                    ).first()

                    if not existing:
                        alert_dict = AnomalyDetector.generate_explainable_alert(
                            district=dist,
                            block=blk,
                            metric_name="Follow-up Completion Rate",
                            observed=round(fu_rate, 1),
                            baseline=round(baseline_fu, 1),
                            pct_change=round(pct_change, 1),
                            score=round(abs(pct_change) / 15.0, 2),
                            model_name="Moving Average Deviation Threshold"
                        )
                        alert_code = f"ALT-{today.year}-{'KM' if dist == 'Kamrup Metro' else 'BP'}-{db.query(PatternAlert).count() + 1:04d}"
                        new_alert = PatternAlert(
                            alert_code=alert_code,
                            period_start=today - timedelta(days=30),
                            period_end=today,
                            **alert_dict
                        )
                        db.add(new_alert)
                        new_alerts_created += 1

    db.commit()

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="ANOMALY_DETECTION_EXECUTION",
        resource_type="PatternAlert",
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Ran AI anomaly detection engine; created {new_alerts_created} new actionable alerts."
    )

    return {
        "status": "success",
        "alerts_generated": new_alerts_created,
        "message": f"AI detection cycle completed. {new_alerts_created} new alerts identified for human review."
    }

@router.put("/{alert_id}/review", response_model=AlertResponse)
def review_alert(
    alert_id: int,
    review_in: AlertReviewRequest,
    request: Request,
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "counsellor", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    alert = db.query(PatternAlert).filter(PatternAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert record not found.")

    verify_district_access(current_user, alert.district)

    alert.review_status = review_in.review_status
    if review_in.review_notes:
        alert.review_notes = review_in.review_notes
    alert.reviewed_by = f"{current_user.full_name} ({current_user.role})"

    db.commit()
    db.refresh(alert)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="ALERT_REVIEW",
        resource_type="PatternAlert",
        resource_id=alert.alert_code,
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Updated alert {alert.alert_code} status to {alert.review_status}"
    )

    return alert

