# Technical Architecture

## 1. Architecture overview

```text
                  USER / BROWSER
                        |
                        v
              React + Vite + TypeScript
                        |
                 HTTPS JSON API
                        |
                        v
                FastAPI Application
                 /      |       \
                /       |        \
               v        v         v
          Input      ML Service  Optional
        Validation      |       Integrations
                        |       /         \
                        v      v           v
                 TF-IDF Vectorizer  LLM explanation
                        |          Evidence search
                        v
                Trained Classifier
                        |
                        v
              Prediction + Explanation
                        |
                        v
                 JSON API Response
                        |
                        v
                React Results UI
```

## 2. Recommended stack

### Frontend
- React + Vite
- TypeScript
- Tailwind CSS
- React Router
- Recharts
- Lucide React
- Vitest + React Testing Library

### Backend
- Python 3.11+ (confirm deployment compatibility)
- FastAPI
- Pydantic
- Uvicorn
- Scikit-learn
- Pandas / NumPy
- Joblib
- Pytest / HTTPX

### Optional services
- Gemini API: explanation/claim extraction only.
- Supabase: persistent history only if time and credentials permit.
- External search API: evidence retrieval only if configured and tested.

Core prediction must not depend on any optional provider.

## 3. Suggested repository layout

```text
truthlens-ai/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── ml/
│   ├── data/
│   ├── artifacts/
│   ├── scripts/
│   ├── tests/
│   └── requirements.txt
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

## 4. Backend request lifecycle

1. Receive request.
2. Validate payload and text length.
3. Normalize text using the same inference preprocessing contract used during training.
4. Combine title and article text according to the recorded training recipe.
5. Transform using the saved fitted TF-IDF vectorizer.
6. Call the saved classifier.
7. Extract predicted class and probability if supported.
8. Apply documented uncertainty policy.
9. Generate deterministic explanation.
10. Return model version, prediction, probability, disclaimer and analysis ID.

## 5. ML artifact contract

Artifacts must be versioned as a matched set:
- `vectorizer.joblib`
- `classifier.joblib`
- `metadata.json`
- `metrics.json`

Metadata should include:
- model_version
- created_at_utc
- dataset_name
- dataset_version or source identifier
- dataset_file_sha256
- target mapping
- train/test split method
- random seed
- preprocessing version
- feature configuration
- classifier configuration
- package versions
- artifact hashes

The backend must fail readiness if the classifier and vectorizer metadata are incompatible.

## 6. Frontend architecture

- `services/api.ts`: typed HTTP client and error normalization.
- `types/api.ts`: request/response types.
- `pages/AnalyzePage.tsx`: controlled submission form.
- `pages/ResultsPage.tsx`: result rendering.
- `components/PredictionBadge.tsx`: accessible prediction status.
- `components/ProbabilityDisplay.tsx`: explicitly labelled model probability.
- `components/EvidenceList.tsx`: only actual retrieved sources.
- `components/Disclaimer.tsx`: shared caveat.
- `services/history.ts`: local history adapter.

Avoid placing API logic directly inside presentation components.

## 7. Deployment topology

Recommended competition MVP:
- Frontend: Vercel or equivalent static hosting.
- Backend: Render or equivalent Python hosting.
- Model artifact: deployed with backend if size permits, otherwise a documented artifact download process with integrity verification.
- CORS: exact deployed frontend origin.
- HTTPS: required for public demo.

Check free-tier sleep, cold-start and artifact-size constraints before finalizing provider choice.

## 8. Observability

Log:
- request ID / analysis ID
- timestamp
- endpoint
- latency
- model version
- success/failure category

Do not log full article text by default. Do not log secrets or personal data.
