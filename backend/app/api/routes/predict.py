from fastapi import APIRouter, HTTPException, Request

from app.core.config import settings
from app.ml.preprocessing import normalize_text
from app.schemas.api import PredictRequest, PredictResponse

router = APIRouter()


@router.post("/predict", response_model=PredictResponse)
async def predict_news(payload: PredictRequest, request: Request):
    rate_limiter = getattr(request.app.state, "rate_limiter", None)
    if rate_limiter is not None:
        rate_limiter.check(request)

    model_service = getattr(request.app.state, "model_service", None)
    if model_service is None or not model_service.is_ready:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "MODEL_UNAVAILABLE",
                "message": "The ML model is currently unavailable. Please try again later.",
            },
        )

    cleaned_text = normalize_text(payload.text)
    if not cleaned_text:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "VALIDATION_ERROR",
                "message": "Please paste article text before analyzing.",
            },
        )

    if len(cleaned_text) < settings.MIN_ARTICLE_LENGTH:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "TEXT_TOO_SHORT",
                "message": "This text may be too short for a meaningful analysis. Add more context.",
            },
        )

    if len(cleaned_text) > settings.MAX_ARTICLE_LENGTH:
        raise HTTPException(
            status_code=413,
            detail={
                "code": "TEXT_TOO_LONG",
                "message": "This article exceeds the maximum supported length. Shorten the text and try again.",
            },
        )

    return model_service.predict(title=payload.title, text=cleaned_text)
