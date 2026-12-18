from fastapi import APIRouter, HTTPException, Request

from app.core.config import settings
from app.ml.preprocessing import normalize_text
from app.schemas.api import ExplainRequest, ExplainResponse

router = APIRouter()


@router.post("/explain", response_model=ExplainResponse)
async def explain_prediction(payload: ExplainRequest, request: Request):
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

    if payload.text is not None:
        cleaned = normalize_text(payload.text)
        if len(cleaned) > settings.MAX_ARTICLE_LENGTH:
            raise HTTPException(
                status_code=413,
                detail={
                    "code": "TEXT_TOO_LONG",
                    "message": "This article exceeds the maximum supported length. Shorten the text and try again.",
                },
            )

    try:
        return model_service.explain(
            analysis_id=payload.analysis_id,
            title=payload.title,
            text=payload.text,
        )
    except KeyError:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "ANALYSIS_NOT_FOUND",
                "message": "Analysis session not found. Please provide article text to recompute explanation.",
            },
        )
