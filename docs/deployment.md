# Deployment and Security Runbook

## Environment Variables
See `.env.example` for all supported variables. Never commit `.env` files or prefix secrets with `VITE_`.

## Local Startup
### Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Frontend
```powershell
cd frontend
npm run dev
```

## Security Controls Implemented
- Pydantic request validation and length limits (`MIN_ARTICLE_LENGTH=30`, `MAX_ARTICLE_LENGTH=50000`, `MAX_TITLE_LENGTH=500`)
- Sliding-window per-IP rate limiting (`RATE_LIMIT_PER_MINUTE=60`)
- Restricted CORS origins via `ALLOWED_ORIGINS`
- Structured JSON logging with request IDs; article text is never logged
- Safe error envelope (`error.code`, `error.message`, `error.request_id`) without stack traces
- SHA-256 verification of ML artifacts on startup
