# TRUTHLENS AI

**See Beyond the Headline. Verify Before You Believe.**

> Doomsnight ML Sprint 2026 | Main Track | Problem Statement 03 — AI-Based Fake News Detector

TRUTHLENS AI is an ML-powered news analysis and verification assistance web application. It analyzes news headlines and article text using a reproducible TF-IDF + Logistic Regression classifier trained on the WELFake dataset, explains the model's top textual signals, and clearly distinguishes model predictions from factual proof.

## Features
- **Genuine ML Text Classification:** Trained on 63,670 deduplicated articles from the WELFake dataset (`tfidf-logistic-regression`, v1.0.0).
- **Deterministic Feature Explanations:** Surfaces top weighted TF-IDF n-grams contributing to each prediction.
- **Uncertainty Policy:** Flags low-margin predictions (`|P(REAL) - P(FAKE)| < 0.15`) as `UNCERTAIN` / Needs Further Review.
- **Transparent Evaluation Dashboard:** Displays actual held-out test metrics (`Accuracy`, `Macro Precision`, `Macro Recall`, `Macro F1`, `ROC-AUC`) alongside local browser history.
- **Responsible AI UX:** Separates model prediction, model-estimated probability, feature explanation, and independent evidence availability.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide React, Vitest
- **Backend:** Python 3.13, FastAPI, Pydantic v2, Uvicorn, HTTPX, Pytest
- **ML:** Scikit-learn, Pandas, NumPy, Joblib, Matplotlib, Seaborn

## Dataset Attribution
- **Dataset:** [WELFake](https://zenodo.org/records/4561253) (CC-BY-4.0)
- **Raw rows:** 72,134 | **Clean deduplicated rows:** 63,670 (`34,789` FAKE, `28,881` REAL)

## Quick Start

### 1. Backend Setup & Training
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Download WELFake dataset from Zenodo
.\.venv\Scripts\python.exe scripts\download_welfake.py

# Audit dataset, train & compare models, and save artifacts
.\.venv\Scripts\python.exe -m app.ml.train --data data\WELFake_Dataset.csv --artifacts artifacts

# Start FastAPI server
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## API Endpoints
- `GET /api/health` — Backend and ML artifact readiness
- `GET /api/model/metrics` — Saved held-out evaluation metrics and model comparison
- `POST /api/predict` — Classify `{ title?, text }` using the loaded ML model
- `POST /api/explain` — Return deterministic TF-IDF feature contributions

## Held-Out Evaluation Results (Test Size: 12,734)
| Model | Accuracy | Macro Precision | Macro Recall | Macro F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Multinomial Naive Bayes | 87.96% | 87.82% | 88.06% | 87.90% | 0.9474 |
| **Logistic Regression (Selected)** | **96.08%** | **96.02%** | **96.09%** | **96.05%** | **0.9936** |

## Testing
```powershell
# Backend tests
cd backend && .\.venv\Scripts\python.exe -m pytest -v

# Frontend typecheck, unit tests, and build
cd frontend && npm run typecheck && npm run test && npm run build
```

## Documentation
- [Architecture](docs/architecture.md)
- [Dataset Audit](docs/dataset.md)
- [Model Evaluation](docs/model_evaluation.md)
- [Testing Report](docs/testing_report.md)
- [Deployment & Security](docs/deployment.md)
- [Known Limitations](docs/known_limitations.md)
- [Changelog](docs/changelog.md)
