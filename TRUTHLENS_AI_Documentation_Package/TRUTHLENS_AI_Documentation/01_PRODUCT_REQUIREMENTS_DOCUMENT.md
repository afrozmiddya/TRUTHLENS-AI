# Product Requirements Document (PRD)
## TRUTHLENS AI — AI-Powered News Analysis and Verification Assistance

**Version:** 1.0  
**Status:** Build specification  
**Competition:** Doomsnight ML Sprint 2026  
**Track:** Main Track  
**Problem statement:** 03 — AI-Based Fake News Detector

---

## 1. Product summary

TRUTHLENS AI is a web application that analyzes user-submitted news headlines and article text using a trained machine-learning text classifier. It returns a model prediction, an appropriately labelled probability/score, and an explanation of the model's textual signals. Where a reliable external search provider is configured, the product may additionally show independent sources relevant to extracted claims.

The product helps users pause and investigate suspicious content. It must not claim to establish truth solely from writing style or dataset similarity.

**Tagline:** See Beyond the Headline. Verify Before You Believe.

## 2. Problem statement

The Doomsnight booklet describes the problem as the rapid spread of misinformation across digital platforms, making it difficult to distinguish authentic news from fabricated information and potentially misleading public opinion.

## 3. Product goals

### Primary goals
- Provide a working, reproducible ML-based text classification workflow.
- Make model output understandable to non-technical users.
- Communicate uncertainty and limitations clearly.
- Demonstrate a genuine dataset, training pipeline, held-out evaluation and API.
- Deliver a usable responsive web application.

### Secondary goals
- Provide optional claim extraction and external evidence lookup.
- Keep a history of user analyses where storage is configured.
- Present actual model evaluation metrics transparently.

### Non-goals for the competition MVP
- Guaranteeing whether a story is true.
- Detecting every form of misinformation.
- Identifying the author or intent of an article.
- Automated moderation, censorship, or takedown.
- Image, audio, video, or deepfake detection.
- Browser extension or social-platform integration.
- Training a large language model from scratch.

## 4. Target users

1. **General reader:** Wants a quick, understandable initial assessment of a news article.
2. **Student/researcher:** Wants to explore model predictions and learn about misinformation classification.
3. **Evaluator/judge:** Needs to inspect the working demo, ML method, evaluation, limitations and reproducibility.
4. **Project maintainer:** Needs reproducible training, deployment, logs and clear documentation.

## 5. Core user stories

- As a reader, I can paste a headline and article text and request an analysis.
- As a reader, I can see whether the model classifies the text as REAL-like or FAKE-like according to its training labels.
- As a reader, I can see the model's class probability without mistaking it for factual certainty.
- As a reader, I can understand which textual features influenced the model, with caveats.
- As a reader, I can see independent evidence only when real source retrieval succeeded.
- As a reader, I can review my recent analyses during the current session.
- As a judge, I can inspect the dataset, training command, evaluation metrics and confusion matrix.
- As a maintainer, I can run the frontend and backend locally using documented steps.

## 6. Functional requirements

### FR-01 — Landing page
- Explain the product and its limitations.
- Provide a clear CTA to analyze news.
- Explain the three layers: ML prediction, explanation, external evidence (if enabled).

### FR-02 — Text submission
- Accept optional headline and required article text.
- Show character and word counts.
- Validate empty, too-short and oversized content.
- Provide clear loading, error and success states.
- Do not silently truncate submitted text.

### FR-03 — ML prediction
- Use the saved, trained model artifact.
- Use the matching fitted vectorizer artifact.
- Return predicted class and class probabilities when supported.
- Return model name/version and analysis ID.
- Reject requests if the model is not loaded; never use a random or hardcoded fallback.

### FR-04 — Explanation
- Provide a deterministic model explanation based on the model's available features, such as influential TF-IDF terms.
- Label it as an explanation of model behaviour, not proof of truth.
- Do not claim a token caused misinformation.

### FR-05 — Evidence assistance (optional)
- Extract checkable claims only if the configured provider supports it.
- Search independent sources through a real provider.
- Display publisher/source name, title, URL, publication date if available, and retrieval timestamp.
- Separate corroborating, contradicting, and inconclusive evidence.
- If no provider is configured or search fails, show an unavailable state. Do not invent sources.

### FR-06 — Metrics
- Display only metrics produced by the saved evaluation run.
- Include dataset version, split method, test size, seed and model version.
- Distinguish offline test metrics from live-user accuracy.

### FR-07 — History
- MVP: browser-local/session history, clearly labelled as local to the browser.
- Optional: persistent server-side history with authentication and user consent.
- Do not store article text by default unless the user is informed.

### FR-08 — Methodology
- Explain dataset source, preprocessing, split, models compared, evaluation metrics and limitations.

### FR-09 — Health and diagnostics
- Provide backend health and model readiness status.
- Never expose environment variables, secrets, stack traces or sensitive filesystem paths.

## 7. Non-functional requirements

- Responsive layout for mobile, tablet and desktop.
- Accessible keyboard navigation and visible focus states.
- Semantic HTML and labelled form controls.
- Backend request-size and input-length limits.
- Predictable API error schema.
- CORS restricted to configured frontend origins.
- Secrets stored only in environment variables.
- Deterministic training with recorded random seed.
- Model and vectorizer version compatibility checks.
- No misleading or fabricated metrics.
- Graceful operation without optional Gemini, database or evidence-search credentials.

## 8. UX principles

- Clear before clever.
- Show the result and its caveat together.
- Avoid binary green/red treatment that implies certainty.
- Use “Model predicts REAL-like” and “Model predicts FAKE-like” language.
- Provide a neutral “Model is uncertain / needs further review” presentation when the configured threshold policy calls for it.
- Evidence must be source-linked and traceable.

## 9. Success measures

### Product functionality
- User can submit an article and receive a real model response.
- Prediction response is reproducible for the same model version and input.
- Error states work.
- Frontend and backend integrate successfully.

### ML quality
- Held-out metrics are generated and saved.
- Class-wise precision, recall and F1 are visible.
- Confusion matrix is available.
- Leakage checks and duplicate handling are documented.
- No unsubstantiated accuracy target is promised.

### Competition readiness
- Public GitHub repository with README.
- Reproducible setup and training instructions.
- Working demo.
- PDF presentation and genuine product recording.
- Clear limitations and honest evaluation.

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Dataset bias / source leakage | Deduplicate, inspect provenance, add source-aware evaluation if metadata permits |
| Overconfident probabilities | Calibrate if feasible; otherwise label as raw model probability |
| Model learns publisher/style shortcuts | Inspect features and test on out-of-distribution examples |
| LLM hallucinated sources | Evidence must come from actual retrieval results |
| API provider outage | ML classifier works independently |
| Large model artifact | Keep artifact out of Git if necessary; document download/materialization |
| Deadline pressure | Freeze MVP scope; optional features never block core workflow |

## 11. Acceptance criteria

The MVP is accepted only when:
- Dataset provenance and schema are documented.
- Data processing and split are reproducible.
- At least two baseline models are compared.
- Final model and vectorizer are saved and load successfully.
- Metrics are generated from held-out data.
- Prediction API returns actual model output.
- Frontend can submit text and render actual API results.
- Error and unavailable states work.
- Tests and production build results are recorded.
- README contains reproducible instructions.
