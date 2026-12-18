from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class ErrorDetail(BaseModel):
    code: str
    message: str
    request_id: str


class ErrorEnvelope(BaseModel):
    error: ErrorDetail


class HealthResponse(BaseModel):
    status: str
    model_ready: bool
    model_name: Optional[str] = None
    model_version: Optional[str] = None


class PredictRequest(BaseModel):
    title: Optional[str] = Field(default=None, max_length=500)
    text: str = Field(...)


class PredictResponse(BaseModel):
    analysis_id: str
    prediction: Literal["REAL", "FAKE", "UNCERTAIN"]
    model_probability: float
    probability_label: Literal["model_estimated_probability"] = "model_estimated_probability"
    confidence_band: str
    model_name: str
    model_version: str
    created_at: str
    disclaimer: str


class ExplainRequest(BaseModel):
    analysis_id: Optional[str] = None
    title: Optional[str] = Field(default=None, max_length=500)
    text: Optional[str] = None


class ExplanationItem(BaseModel):
    term: str
    contribution: float
    direction: Literal["toward_predicted_class", "toward_opposite_class", "toward_real", "toward_fake"]


class ExplainResponse(BaseModel):
    analysis_id: str
    explanation_type: str
    items: List[ExplanationItem]
    notice: str


class MetricsResponse(BaseModel):
    model_name: Optional[str] = None
    model_version: Optional[str] = None
    dataset: str = "WELFake"
    evaluation_split: str = "stratified_holdout_80_20"
    test_size: int = 0
    train_size: Optional[int] = None
    random_seed: Optional[int] = None
    metrics: Dict[str, Optional[float]]
    per_class: Optional[Dict[str, Any]] = None
    confusion_matrix: Optional[List[List[int]]] = None
    model_comparison: Optional[List[Dict[str, Any]]] = None
    metrics_status: Literal["evaluated", "not_trained"] = "not_trained"
