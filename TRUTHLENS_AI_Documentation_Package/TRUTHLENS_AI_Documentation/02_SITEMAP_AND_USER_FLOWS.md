# Sitemap and User Flows

## 1. Sitemap

```text
TRUTHLENS AI
|
|-- /                         Landing page
|   |-- Product introduction
|   |-- How it works
|   |-- Capabilities
|   |-- Limitations / responsible use
|   `-- CTA: Analyze News
|
|-- /analyze                  Detection workspace
|   |-- Headline input (optional)
|   |-- Article text input
|   |-- Validation
|   `-- Analyze action
|
|-- /analysis/:analysisId     Analysis result
|   |-- Model prediction
|   |-- Probability / uncertainty
|   |-- Model explanation
|   |-- Evidence panel (only if available)
|   |-- Limitations
|   `-- Analyze another article
|
|-- /dashboard                Analytics
|   |-- Analysis count (actual local/persisted history)
|   |-- Prediction distribution
|   |-- Model evaluation metrics
|   `-- Recent analyses
|
|-- /methodology              About the model
|   |-- Dataset
|   |-- Preprocessing
|   |-- Model comparison
|   |-- Evaluation
|   `-- Limitations
|
|-- /history                  Local analysis history
|
`-- /about                    Product and project information
```

## 2. Global navigation

Desktop:
- Logo: TRUTHLENS AI
- Analyze
- Dashboard
- Methodology
- History
- About

Primary navigation CTA: **Analyze News**

Mobile:
- Brand
- Menu button
- Compact navigation drawer
- Persistent visible Analyze CTA where practical

## 3. Primary user flow

```text
Landing
  |
  v
Analyze News
  |
  v
Enter headline and article text
  |
  v
Client-side validation
  |
  v
POST /api/predict
  |
  +---- API/model error ---> Clear error state and retry
  |
  v
Receive model prediction
  |
  v
Render result + model probability + caveat
  |
  v
Request explanation
  |
  +---- Optional evidence lookup, only if configured
  |
  v
Save to local history
  |
  v
Analyze another article
```

## 4. Result-state flow

- `idle`: no result yet.
- `validating`: checking input.
- `loading`: API request in progress.
- `success`: prediction received.
- `uncertain`: result is below the configured decision threshold or otherwise flagged for review.
- `error`: request failed.
- `model_unavailable`: backend is running but model is not ready.

Never display a sample prediction as if it came from a live inference request.

## 5. Dashboard rules

- Counts must be derived from actual history records.
- Offline evaluation metrics must be labelled as test-set metrics.
- Never combine live user predictions with model test metrics.
- Empty state must explain that no analyses have been run yet.
- Charts must use real data, not decorative placeholder values.

## 6. Navigation and accessibility

- Every page has a descriptive title.
- Browser back/forward navigation works.
- Links are keyboard accessible.
- Forms have persistent labels.
- Loading state is announced accessibly.
- Color is never the only indicator of REAL/FAKE/uncertain status.
