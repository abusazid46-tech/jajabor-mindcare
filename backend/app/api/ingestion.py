import io
import json
from datetime import datetime, timezone, date
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request
from sqlalchemy.orm import Session
import pandas as pd
from app.core.database import get_db
from app.core.audit import record_audit
from app.models.ingestion import DataIngestionJob
from app.models.programme_data import ProgrammeRecord
from app.models.user import User
from app.schemas.ingestion import IngestionJobResponse, CSVValidationPreviewResponse
from app.api.deps import require_roles, get_current_user

router = APIRouter(prefix="/ingestion", tags=["Tele-MANAS Data Integration"])

@router.post("/validate-preview", response_model=CSVValidationPreviewResponse)
async def validate_preview_csv(
    file: UploadFile = File(...),
    custom_mapping: Optional[str] = Form(None),
    current_user: User = Depends(require_roles(["data_analyst", "state_admin", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    """
    Validates a Tele-MANAS CSV batch file prior to database ingestion.
    Returns preview rows, accepted, duplicate, missing-field and rejected counts.
    Does NOT write to database.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload a standard CSV file.")

    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")

    total_rows = len(df)
    if total_rows == 0:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

    default_mapping = {
        "CallID": "record_code",
        "District": "district",
        "Block": "block",
        "Date": "record_date",
        "Category": "service_category",
        "Duration": "call_duration_seconds",
        "AgeGroup": "age_group",
        "Gender": "gender",
        "Urgency": "urgency_level",
        "ReferralNeeded": "referral_needed"
    }

    if custom_mapping:
        try:
            parsed_custom = json.loads(custom_mapping)
            default_mapping.update(parsed_custom)
        except Exception:
            pass

    actual_cols_lower = {c.lower(): c for c in df.columns}
    matched_cols = {}
    for expected_csv_col, target_field in default_mapping.items():
        if expected_csv_col.lower() in actual_cols_lower:
            matched_cols[actual_cols_lower[expected_csv_col.lower()]] = target_field

    df = df.rename(columns=matched_cols)

    required_fields = ["record_code", "district", "block", "record_date", "service_category"]
    missing_required = [f for f in required_fields if f not in df.columns]
    if missing_required:
        raise HTTPException(
            status_code=400,
            detail=f"Uploaded CSV missing required mapped columns: {', '.join(missing_required)}. Available columns: {list(df.columns)}"
        )

    duplicate_rows = 0
    missing_fields_count = 0
    accepted_rows = 0
    rejected_rows = 0
    error_samples = []
    preview_rows = []

    existing_codes = set(c[0] for c in db.query(ProgrammeRecord.record_code).all())
    seen_in_batch = set()

    for idx, row in df.iterrows():
        try:
            rec_code = str(row.get("record_code", f"TM-BATCH-{idx:04d}")).strip()
            is_dup = (rec_code in existing_codes or rec_code in seen_in_batch)
            if is_dup:
                duplicate_rows += 1
                if len(preview_rows) < 10:
                    preview_rows.append({
                        "row_index": idx + 1,
                        "record_code": rec_code,
                        "district": str(row.get("district", "N/A")),
                        "block": str(row.get("block", "N/A")),
                        "record_date": str(row.get("record_date", "N/A")),
                        "service_category": str(row.get("service_category", "N/A")),
                        "validation_status": "Duplicate",
                        "validation_note": "Record code already exists in database or batch."
                    })
                continue

            seen_in_batch.add(rec_code)

            raw_date = row.get("record_date")
            has_missing = False
            notes = []
            if pd.isna(raw_date):
                has_missing = True
                notes.append("Date missing (imputed to today)")
            else:
                try:
                    ts = pd.to_datetime(raw_date)
                    if pd.isna(ts):
                        has_missing = True
                        notes.append("Invalid date format (imputed to today)")
                except Exception:
                    has_missing = True
                    notes.append("Invalid date string (imputed to today)")

            if pd.isna(row.get("service_category")):
                has_missing = True
                notes.append("Service category missing (imputed default)")

            if pd.isna(row.get("call_duration_seconds")):
                has_missing = True
                notes.append("Duration missing (imputed 300s)")

            if has_missing:
                missing_fields_count += 1

            accepted_rows += 1
            if len(preview_rows) < 10:
                preview_rows.append({
                    "row_index": idx + 1,
                    "record_code": rec_code,
                    "district": str(row.get("district", "Kamrup Metro")).strip(),
                    "block": str(row.get("block", "Dispur")).strip(),
                    "record_date": str(row.get("record_date", "Today")),
                    "service_category": str(row.get("service_category", "Stress & Academic Pressure")).strip(),
                    "validation_status": "Missing Fields Imputed" if has_missing else "Accepted",
                    "validation_note": "; ".join(notes) if notes else "Valid schema and field values."
                })

        except Exception as err:
            rejected_rows += 1
            if len(error_samples) < 5:
                error_samples.append(f"Row {idx+1}: {str(err)}")
            if len(preview_rows) < 10:
                preview_rows.append({
                    "row_index": idx + 1,
                    "record_code": str(row.get("record_code", "N/A")),
                    "district": str(row.get("district", "N/A")),
                    "block": str(row.get("block", "N/A")),
                    "record_date": str(row.get("record_date", "N/A")),
                    "service_category": str(row.get("service_category", "N/A")),
                    "validation_status": "Rejected",
                    "validation_note": f"Error: {str(err)}"
                })

    return CSVValidationPreviewResponse(
        filename=file.filename,
        total_rows=total_rows,
        accepted_rows=accepted_rows,
        rejected_rows=rejected_rows,
        duplicate_rows=duplicate_rows,
        missing_fields_count=missing_fields_count,
        error_samples=error_samples,
        preview_rows=preview_rows,
        can_import=accepted_rows > 0
    )


@router.get("/jobs", response_model=List[IngestionJobResponse])
def list_ingestion_jobs(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    return db.query(DataIngestionJob).order_by(DataIngestionJob.upload_date.desc()).all()

@router.get("/jobs/{job_id}", response_model=IngestionJobResponse)
def get_ingestion_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    job = db.query(DataIngestionJob).filter(DataIngestionJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Ingestion job record not found.")
    return job

@router.post("/upload-csv", response_model=IngestionJobResponse)
async def upload_csv_dataset(
    request: Request,
    file: UploadFile = File(...),
    custom_mapping: Optional[str] = Form(None),
    current_user: User = Depends(require_roles(["data_analyst", "state_admin", "system_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    """
    Ingests and validates de-identified or synthetic Tele-MANAS CSV batch datasets.
    Checks field mapping, duplicate IDs, missing values, and calculates data quality scores.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload a standard CSV file.")

    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")

    total_rows = len(df)
    if total_rows == 0:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

    # Default Tele-MANAS column mapping
    default_mapping = {
        "CallID": "record_code",
        "District": "district",
        "Block": "block",
        "Date": "record_date",
        "Category": "service_category",
        "Duration": "call_duration_seconds",
        "AgeGroup": "age_group",
        "Gender": "gender",
        "Urgency": "urgency_level",
        "ReferralNeeded": "referral_needed"
    }

    if custom_mapping:
        try:
            parsed_custom = json.loads(custom_mapping)
            default_mapping.update(parsed_custom)
        except Exception:
            pass

    # Rename columns based on mapping
    column_map_inverse = {k.lower(): v for k, v in default_mapping.items()}
    actual_cols_lower = {c.lower(): c for c in df.columns}

    matched_cols = {}
    for expected_csv_col, target_field in default_mapping.items():
        if expected_csv_col.lower() in actual_cols_lower:
            matched_cols[actual_cols_lower[expected_csv_col.lower()]] = target_field

    df = df.rename(columns=matched_cols)

    required_fields = ["record_code", "district", "block", "record_date", "service_category"]
    missing_required = [f for f in required_fields if f not in df.columns]
    if missing_required:
        raise HTTPException(
            status_code=400,
            detail=f"Uploaded CSV missing required mapped columns: {', '.join(missing_required)}. Available columns: {list(df.columns)}"
        )

    # Validation & Quality metrics
    duplicate_rows = 0
    missing_values_handled = 0
    valid_rows = 0
    invalid_rows = 0
    error_samples = []

    existing_codes = set(
        c[0] for c in db.query(ProgrammeRecord.record_code).all()
    )
    seen_in_batch = set()

    records_to_insert = []
    for idx, row in df.iterrows():
        try:
            rec_code = str(row.get("record_code", f"TM-BATCH-{idx:04d}")).strip()
            if rec_code in existing_codes or rec_code in seen_in_batch:
                duplicate_rows += 1
                continue

            seen_in_batch.add(rec_code)

            dist = str(row.get("district", "Kamrup Metro")).strip()
            blk = str(row.get("block", "Dispur")).strip()
            
            raw_date = row.get("record_date")
            parsed_date = None
            if not pd.isna(raw_date):
                try:
                    parsed_ts = pd.to_datetime(raw_date)
                    if not pd.isna(parsed_ts):
                        parsed_date = parsed_ts.date()
                except Exception:
                    parsed_date = None

            if parsed_date is None:
                parsed_date = date.today()
                missing_values_handled += 1

            cat = str(row.get("service_category", "Stress & Academic Pressure")).strip()
            if pd.isna(row.get("service_category")):
                missing_values_handled += 1

            dur = int(row.get("call_duration_seconds", 300)) if not pd.isna(row.get("call_duration_seconds")) else 300
            age = str(row.get("age_group", "25-44")).strip() if not pd.isna(row.get("age_group")) else "25-44"
            gen = str(row.get("gender", "Undisclosed")).strip() if not pd.isna(row.get("gender")) else "Undisclosed"
            
            raw_ref = str(row.get("referral_needed", "False")).strip().lower()
            ref_needed = raw_ref in ["yes", "true", "1", "y"]

            urg = str(row.get("urgency_level", "Routine Informational")).strip()

            new_record = ProgrammeRecord(
                record_code=rec_code,
                district=dist,
                block=blk,
                record_date=parsed_date,
                service_category=cat,
                call_duration_seconds=dur,
                repeat_caller=False,
                age_group=age,
                gender=gen,
                referral_needed=ref_needed,
                urgency_level=urg,
                source_dataset=f"CSV Import: {file.filename}",
                is_synthetic=True
            )
            records_to_insert.append(new_record)
            existing_codes.add(rec_code)
            valid_rows += 1

        except Exception as err:
            invalid_rows += 1
            if len(error_samples) < 5:
                error_samples.append(f"Row {idx+1}: {str(err)}")

    if records_to_insert:
        db.add_all(records_to_insert)

    completeness_pct = round(((total_rows - invalid_rows) / max(1, total_rows) * 100.0), 1)

    quality_report = {
        "completeness_score": completeness_pct,
        "format_compliance": round(((valid_rows / max(1, total_rows)) * 100.0), 1),
        "missing_values_handled": missing_values_handled,
        "duplicate_rows_detected": duplicate_rows,
        "error_samples": error_samples,
        "validation_status": "Passed" if invalid_rows == 0 else "Warnings Present"
    }

    job = DataIngestionJob(
        filename=file.filename,
        uploaded_by=current_user.email,
        upload_date=datetime.now(timezone.utc),
        total_rows=total_rows,
        valid_rows=valid_rows,
        invalid_rows=invalid_rows,
        duplicate_rows=duplicate_rows,
        missing_values_handled=missing_values_handled,
        status="Success" if valid_rows > 0 else "Failed",
        field_mappings=json.dumps(default_mapping),
        quality_report=json.dumps(quality_report),
        is_synthetic=True
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="DATASET_IMPORT",
        resource_type="DataIngestionJob",
        resource_id=str(job.id),
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Imported CSV dataset '{file.filename}': {valid_rows} valid records loaded, {duplicate_rows} duplicates skipped."
    )

    return job

