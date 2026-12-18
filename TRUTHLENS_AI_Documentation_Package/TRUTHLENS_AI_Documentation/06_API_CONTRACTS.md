# API Contracts

Base path: `/api`

All responses are JSON. Use a consistent error envelope.

## 1. GET `/api/health`

Example response:
```json
{
  "status": "ok",
  "model_ready": true,
  "model_name": "tfidf-logistic-regression",
  "model_version": "1.0.0"
}
```

Do not return secret values, environment contents or internal paths.

## 2. POST `/api/predict`

Request:
```json
{
  "title": "Optional headline",
  "text": "Required news article text"
}
```

Success response:
```json
{
  "analysis_id": "server-generated-uuid",
  "prediction": "FAKE",
  "model_probability": 0.82,
  "probability_label": "model_estimated_probability",
  "confidence_band": "model_signal",
  "model_name": "tfidf-logistic-regression",
  "model_version": "1.0.0",
  "created_at": "2026-12-18T12:00:00Z",
  "disclaimer": "This is a model prediction, not proof of factual accuracy."
}
```

The values above are schema examples only, not expected model results. Actual responses must use real inference output.

Prediction enum:
- `REAL`
- `FAKE`
- `UNCERTAIN` (only if implemented by documented decision policy)

Validation:
- text required
- trim whitespace
- minimum and maximum length configured centrally
- reject unsupported content types
- rate limit public deployment
- do not silently truncate

## 3. POST `/api/explain`

Request:
```json
{
  "analysis_id": "existing-analysis-id"
}
```

Response:
```json
{
  "analysis_id": "existing-analysis-id",
  "explanation_type": "linear_model_feature_contribution",
  "items": [
    {
      "term": "example term",
      "contribution": 0.12,
      "direction": "toward_predicted_class"
    }
  ],
  "notice": "These features explain model behaviour, not factual truth."
}
```

Example term and value are placeholders. Return only values actually derived from the model.

If analysis data is not retained, allow a safe request design that recomputes from supplied text or return a documented not-found response.

## 4. GET `/api/model/metrics`

Response:
```json
{
  "model_name": "tfidf-logistic-regression",
  "model_version": "1.0.0",
  "dataset": "WELFake",
  "evaluation_split": "stratified_holdout",
  "test_size": 0,
  "metrics": {
    "accuracy": null,
    "macro_precision": null,
    "macro_recall": null,
    "macro_f1": null
  },
  "metrics_status": "not_trained"
}
```

Nulls must be replaced only with real generated values. `test_size: 0` and nulls are schema placeholders until a training run produces actual values.

## 5. GET `/api/history`

For MVP, browser-local history may be used instead of a server endpoint. If implemented:
- pagination
- no article body by default
- explicit storage/retention policy
- user scoping if authenticated

## 6. Error schema

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please provide article text.",
    "request_id": "server-generated-id"
  }
}
```

Suggested status codes:
- 400 malformed request
- 413 request too large
- 422 schema/input validation error
- 429 rate limit
- 503 model unavailable
- 500 unexpected server error

Never return Python stack traces to public clients.

## 7. API documentation

Enable FastAPI OpenAPI docs in development. For production, decide whether public interactive docs are appropriate for the competition demo.
