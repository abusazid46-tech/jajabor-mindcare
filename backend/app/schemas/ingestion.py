from typing import Optional, Dict, Any, List
from pydantic import BaseModel, ConfigDict
from datetime import datetime

class IngestionJobResponse(BaseModel):
    id: int
    filename: str
    uploaded_by: str
    upload_date: datetime
    total_rows: int
    valid_rows: int
    invalid_rows: int
    duplicate_rows: int
    missing_values_handled: int
    status: str
    field_mappings: Optional[str] = None
    quality_report: Optional[str] = None
    is_synthetic: bool

    model_config = ConfigDict(from_attributes=True)

class CSVValidationPreviewResponse(BaseModel):
    filename: str
    total_rows: int
    accepted_rows: int
    rejected_rows: int
    duplicate_rows: int
    missing_fields_count: int
    error_samples: List[str]
    preview_rows: List[Dict[str, Any]]
    can_import: bool

class AssistantQuery(BaseModel):
    question: str
    district: Optional[str] = None

class AssistantResponse(BaseModel):
    query: str
    answer: str
    supporting_evidence: Dict[str, Any]
    suggested_actions: List[str]
    disclaimer: str

class AuditLogResponse(BaseModel):
    id: int
    timestamp: datetime
    user_id: Optional[int] = None
    user_email: str
    user_role: str
    action: str
    resource_type: str
    resource_id: Optional[str] = None
    ip_address: Optional[str] = None
    details: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

