# TRUTHLENS AI — System Architecture

## Overview
TRUTHLENS AI is a full-stack machine-learning web application for news text analysis and verification assistance.

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide React
- **Backend:** Python 3.13, FastAPI, Pydantic v2, Uvicorn
- **ML Engine:** Scikit-learn (`TfidfVectorizer` + `LogisticRegression` / `MultinomialNB`), Pandas, NumPy, Joblib

## Request Flow
1. User submits an optional headline and required article text on `/analyze`.
2. Client-side validation checks empty, too-short (<30 chars), and oversized (>50,000 chars) inputs.
3. Frontend calls `POST /api/predict`.
4. Backend normalizes whitespace, combines headline and body using `combine_title_and_text`, transforms text using the fitted `TfidfVectorizer`, and runs `predict_proba` on the trained `LogisticRegression` classifier.
5. Backend applies the documented uncertainty margin policy (`|P(REAL) - P(FAKE)| < 0.15` -> `UNCERTAIN`) and returns `analysis_id`, `prediction`, `model_probability`, `model_name`, `model_version`, `created_at`, and `disclaimer`.
6. Frontend calls `POST /api/explain` to retrieve top non-zero TF-IDF feature contributions (`tfidf_weight * coef_`) and saves a preview record to browser `localStorage`.
7. Independent evidence retrieval is honestly marked unavailable when no external search provider is configured.
