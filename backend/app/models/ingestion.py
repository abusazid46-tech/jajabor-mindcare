from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from app.core.database import Base

class DataIngestionJob(Base):
    """
    Tracks Tele-MANAS CSV batch ingestion, validation results, duplicates, and quality reports.
    """
    __tablename__ = "data_ingestion_jobs"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    uploaded_by = Column(String(100), nullable=False)
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    total_rows = Column(Integer, default=0)
    valid_rows = Column(Integer, default=0)
    invalid_rows = Column(Integer, default=0)
    duplicate_rows = Column(Integer, default=0)
    missing_values_handled = Column(Integer, default=0)
    status = Column(String(50), default="Pending") # Success, Partial Success, Failed
    field_mappings = Column(Text, nullable=True) # JSON string
    quality_report = Column(Text, nullable=True)  # JSON string
    is_synthetic = Column(Boolean, default=True)

