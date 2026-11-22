from typing import Any, Optional
from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.audit import record_audit
from app.models.user import User
from app.api.deps import require_roles, verify_district_access
from app.reports.csv_generator import generate_csv_report
from app.reports.excel_generator import generate_excel_report
from app.reports.pdf_generator import generate_pdf_report

router = APIRouter(prefix="/reports", tags=["Reporting & Analytics"])

@router.get("/export/csv")
def export_csv(
    request: Request,
    district: Optional[str] = Query(None),
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "data_analyst", "system_admin"])),
    db: Session = Depends(get_db)
):
    effective_district = verify_district_access(current_user, district)
    csv_file = generate_csv_report(db, effective_district)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="REPORT_EXPORT_CSV",
        resource_type="Report",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Exported CSV report for district scope: {effective_district or 'Statewide'}"
    )

    filename = f"mindcare_report_{effective_district or 'statewide'}.csv"
    return StreamingResponse(
        iter([csv_file.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/export/excel")
def export_excel(
    request: Request,
    district: Optional[str] = Query(None),
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "data_analyst", "system_admin"])),
    db: Session = Depends(get_db)
):
    effective_district = verify_district_access(current_user, district)
    excel_stream = generate_excel_report(db, effective_district)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="REPORT_EXPORT_EXCEL",
        resource_type="Report",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Exported Excel report for district scope: {effective_district or 'Statewide'}"
    )

    filename = f"mindcare_report_{effective_district or 'statewide'}.xlsx"
    return StreamingResponse(
        excel_stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/export/pdf")
def export_pdf(
    request: Request,
    district: Optional[str] = Query(None),
    current_user: User = Depends(require_roles(["state_admin", "district_manager", "data_analyst", "system_admin"])),
    db: Session = Depends(get_db)
):
    effective_district = verify_district_access(current_user, district)
    pdf_stream = generate_pdf_report(db, effective_district)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="REPORT_EXPORT_PDF",
        resource_type="Report",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Exported PDF report for district scope: {effective_district or 'Statewide'}"
    )

    filename = f"mindcare_report_{effective_district or 'statewide'}.pdf"
    return StreamingResponse(
        pdf_stream,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

