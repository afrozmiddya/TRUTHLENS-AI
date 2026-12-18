from fastapi import APIRouter, Request

from app.schemas.api import MetricsResponse

router = APIRouter()


@router.get("/model/metrics", response_model=MetricsResponse)
async def get_model_metrics(request: Request):
    model_service = getattr(request.app.state, "model_service", None)
    if model_service is not None:
        return model_service.get_metrics()

    return {
        "model_name": None,
        "model_version": None,
        "dataset": "WELFake",
        "evaluation_split": "stratified_holdout_80_20",
        "test_size": 0,
        "metrics": {
            "accuracy": None,
            "macro_precision": None,
            "macro_recall": None,
            "macro_f1": None,
        },
        "metrics_status": "not_trained",
    }
