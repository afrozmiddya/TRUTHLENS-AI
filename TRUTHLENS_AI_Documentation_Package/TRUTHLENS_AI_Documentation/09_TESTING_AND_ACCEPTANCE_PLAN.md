# Testing and Acceptance Plan

## 1. Test layers

### ML unit tests
- Text normalization.
- Label mapping.
- Empty/null handling.
- Vectorizer/classifier artifact loading.
- Prediction output shape.
- Probability range and class ordering.
- Deterministic inference.
- Model/vectorizer version compatibility.

### Data pipeline tests
- Dataset schema validation.
- Invalid labels rejected/reported.
- Missing rows handled and counted.
- Duplicate detection.
- Stratified split reproducibility.
- Vectorizer fit only on training partition.
- No ID/label leakage into features.

### API tests
- Health endpoint.
- Model metrics endpoint.
- Valid prediction.
- Empty input.
- Too-short input.
- Oversized input.
- Malformed JSON.
- Model unavailable.
- Consistent error schema.
- CORS policy.

### Frontend tests
- Routes render.
- Form validation.
- Loading state.
- API success state.
- API failure state.
- Result labels.
- Probability caveat.
- Evidence unavailable state.
- Empty history.
- Mobile navigation.
- Accessibility basics.

### Integration tests
- Start backend.
- Start frontend.
- Submit real text.
- Confirm real API response appears.
- Confirm history record is created.
- Confirm dashboard derives data from history/metrics.

## 2. Manual acceptance scenarios

1. Submit a sufficiently long sample text and verify the UI displays the API's actual result.
2. Submit a second text and verify the application does not reuse a hardcoded previous result.
3. Stop the backend and verify a useful connection error appears.
4. Temporarily remove model artifacts and verify model-unavailable state.
5. Disable Gemini credentials and verify core prediction still works.
6. Disable evidence search and verify no fake source cards appear.
7. Refresh the page and inspect local history behaviour.
8. Test mobile viewport and keyboard navigation.

## 3. Test data policy

Use labelled examples from a properly attributed dataset for controlled tests. Clearly label any hand-written examples as illustrative. Do not treat a model prediction on a single example as proof of performance.

## 4. Release gate

Do not declare ready until:
- Automated tests have been run.
- Frontend production build passes.
- Backend startup succeeds.
- ML artifacts load.
- Prediction flow works end-to-end.
- Metrics are genuine and reproducible.
- README setup instructions are tested.
- Known limitations are documented.

Record exact commands, exit codes and summary counts in `docs/testing_report.md`.
