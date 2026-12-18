# Execution Roadmap and Antigravity Agent Rules

## 1. Priority order

### P0 — Must work
- Dataset ingestion and audit.
- Reproducible training.
- Two-model comparison.
- Saved model and vectorizer.
- Real FastAPI prediction.
- React analysis workflow.
- Honest result/disclaimer.
- Tests and README.

### P1 — Important if time permits
- Model feature explanation.
- Dashboard with actual metrics/history.
- Methodology page.
- Responsive polish.
- Deployment.

### P2 — Optional
- Gemini claim extraction/explanation.
- Independent evidence search.
- Supabase history.
- Authentication.
- Advanced calibration.
- Source-aware evaluation if metadata supports it.

Never allow P2 to block P0.

## 2. Phase gates

### Phase 1 — Foundation
Exit criteria: repository structure, dependency setup, health endpoint, frontend shell, Git state documented.

### Phase 2 — ML
Exit criteria: data audit, training, evaluation, saved artifacts, fresh-process load test.

### Phase 3 — API
Exit criteria: prediction and metrics endpoints pass tests.

### Phase 4 — Frontend
Exit criteria: user can submit text and see actual model output.

### Phase 5 — QA
Exit criteria: automated and manual acceptance tests recorded; failures fixed or explicitly documented.

### Phase 6 — Release package
Exit criteria: README, screenshots, PDF presentation, demo script, deployment verification if deployed.

## 3. Antigravity operating rules

At each phase:
1. Inspect current files before editing.
2. Preserve working implementation.
3. Implement the smallest complete vertical slice.
4. Run relevant tests immediately.
5. Fix regressions.
6. Update documentation.
7. Commit with a descriptive message.
8. Push only to the intended branch and only if remote is configured.
9. Report evidence, not claims.

Do not:
- Replace real ML with an LLM prompt.
- hardcode predictions.
- fabricate metrics.
- create fake source citations.
- use mock dashboard numbers in production.
- spend excessive time on decorative animation.
- claim all tests pass without running them.
- claim live deployment without testing the deployed URL.

## 4. Required progress report

```text
PHASE:
STATUS:

IMPLEMENTED:
- ...

FILES CREATED/UPDATED:
- ...

COMMANDS RUN:
- ...

TEST RESULTS:
- ...

ML RESULTS (when applicable):
- Dataset rows:
- Train/test sizes:
- Model comparison:
- Metrics:
- Confusion matrix:
- Artifact paths:

BLOCKERS:
- ...

GIT:
- Branch:
- Commit:
- Push status:

NEXT PHASE:
- ...
```

## 5. Final release verdict vocabulary

- `NOT STARTED`
- `IN PROGRESS`
- `BLOCKED`
- `VERIFIED LOCALLY`
- `DEPLOYED — NOT YET VERIFIED`
- `DEPLOYED AND VERIFIED`
- `SUBMISSION READY`

Only use the strongest status supported by recorded evidence.
