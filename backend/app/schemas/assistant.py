from typing import Optional, Dict, Any, List
from pydantic import BaseModel

class AssistantQuery(BaseModel):
    question: str
    district: Optional[str] = None

class AssistantResponse(BaseModel):
    query: str
    answer: str
    supporting_evidence: Dict[str, Any]
    suggested_actions: List[str]
    district: Optional[str] = None
    reporting_period: str
    dataset_classification: str
    sql_metrics_summary: Dict[str, Any]
    insufficient_data: bool = False
    disclaimer: str
