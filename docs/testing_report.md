# Testing and Acceptance Report

## Automated Test Suites

### 1. Backend ML & API Tests (`pytest`)
- **Command:** `.\.venv\Scripts\python.exe -m pytest -v` (in `backend/`)
- **Exit Code:** `0`
- **Result:** `9 passed` (0 failed)
- **Coverage:**
  - Text normalization & title/body combination (`test_ml.py`)
  - Dataset audit, invalid label rejection, and duplicate removal (`test_ml.py`)
  - Fresh-process artifact loading & deterministic prediction/explanation (`test_ml.py`)
  - Missing artifact graceful unready state (`test_ml.py`)
  - `/api/health`, `/api/model/metrics`, `/api/predict`, `/api/explain` (`test_api.py`)
  - Empty, too-short (422), oversized (413), malformed JSON (422), and model-unavailable (503) error handling (`test_api.py`)

### 2. Frontend TypeScript, Unit Tests & Production Build
- **Commands:** `npm run typecheck`, `npm run test`, `npm run build` (in `frontend/`)
- **Exit Code:** `0`
- **Result:** `5 passed` (Vitest + React Testing Library), `tsc --noEmit` passed, `vite build` succeeded.
- **Coverage:**
  - Landing page copy and CTA rendering
  - Client-side empty & too-short validation on `/analyze`
  - End-to-end mocked prediction + explanation rendering, probability display, and unavailable evidence state
  - API 503 error state rendering
  - Dashboard offline metrics rendering and disclaimer visibility
