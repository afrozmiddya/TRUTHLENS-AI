from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/health")
async def health_check(request: Request):
    model_service = getattr(request.app.state, "model_service", None)
    if model_service and model_service.is_ready:
        return {
            "status": "ok",
            "model_ready": True,
            "model_name": model_service.model_name,
            "model_version": model_service.model_version,
        }
    return {
        "status": "ok",
        "model_ready": False,
        "model_name": None,
        "model_version": None,
    }
