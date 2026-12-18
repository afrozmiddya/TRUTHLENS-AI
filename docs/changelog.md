# Changelog

## v1.0.0 (2026-12-18)
- Initial competition-ready release for Doomsnight ML Sprint 2026 (Main Track, Problem Statement 03).
- Added Zenodo WELFake dataset acquisition, SHA-256 provenance tracking, and dataset audit.
- Trained and compared `MultinomialNB` and `LogisticRegression` on deduplicated 80/20 stratified split.
- Implemented FastAPI backend (`/api/health`, `/api/model/metrics`, `/api/predict`, `/api/explain`) with Pydantic validation, rate limiting, and structured logging.
- Implemented React + TypeScript + Tailwind frontend with all 7 routes, local browser history, Recharts distribution, and responsible AI disclaimers.
- Verified with `pytest` (9 passed), `vitest` (5 passed), `tsc --noEmit`, `vite build`, and live Uvicorn end-to-end API checks.
