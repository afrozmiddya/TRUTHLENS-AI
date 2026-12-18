# Deployment and Security Runbook

## 1. Environment variables

Create `.env.example` with names and safe placeholders only.

Possible variables:
- `VITE_API_BASE_URL`
- `ALLOWED_ORIGINS`
- `GEMINI_API_KEY` (optional, backend only)
- `SUPABASE_URL` (optional)
- `SUPABASE_SERVICE_ROLE_KEY` (optional, backend only)
- `EVIDENCE_SEARCH_API_KEY` (optional, backend only)

Never prefix a secret with `VITE_`. Vite variables are exposed to browser code.

## 2. Local development

Backend:
1. Create virtual environment.
2. Install `backend/requirements.txt`.
3. Set environment variables.
4. Ensure model artifacts exist.
5. Start FastAPI with Uvicorn using documented module path.

Frontend:
1. Install npm dependencies.
2. Set `VITE_API_BASE_URL` to local backend.
3. Start Vite dev server.

Document exact commands after repository structure is finalized.

## 3. Production deployment

Frontend:
- Build static assets.
- Set production API base URL.
- Deploy to Vercel or equivalent.

Backend:
- Deploy FastAPI service to a Python-capable host.
- Include or securely fetch model artifacts.
- Set exact allowed frontend origin.
- Configure health checks.
- Verify cold-start and memory requirements.

## 4. Security checklist

- HTTPS enabled.
- CORS restricted.
- Input size and rate limits.
- Secrets server-side only.
- No raw article logging by default.
- No stack traces to clients.
- Dependency versions pinned.
- Dataset and artifact checksums recorded.
- No credentials committed.
- No public admin endpoints.
- Optional database RLS enabled.
- Error messages do not leak internals.

## 5. Deployment verification

After deployment:
- Open frontend URL.
- Check backend health.
- Check model readiness.
- Submit a real test article.
- Confirm prediction and explanation.
- Confirm evidence unavailable state is honest if not configured.
- Inspect browser console and server logs.
- Record tested URL and timestamp.

Do not claim deployment succeeded based solely on a hosting provider's build status.
