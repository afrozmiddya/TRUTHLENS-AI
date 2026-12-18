# ML Dataset, Training and Evaluation Specification

## 1. Objective

Train a reproducible text classifier that predicts the label associated with submitted news text in the chosen training dataset.

The model learns dataset patterns. It does not directly determine objective truth.

## 2. Primary dataset

**WELFake**  
Source: https://zenodo.org/records/4561253

Reported research dataset size: 72,134 articles. Verify the downloaded file and actual row count before training.

Expected fields commonly include:
- Serial number / ID
- Title
- Text
- Label

Expected label mapping in the project specification:
- 0 = Fake
- 1 = Real

Verify mapping against the exact downloaded dataset documentation/file. Do not assume a mapping if the actual source differs.

Before use:
- Read source documentation and licence/terms.
- Record source URL and download date.
- Compute SHA-256 checksum.
- Preserve attribution.
- Do not commit the raw dataset unless permitted and necessary.

## 3. Data audit

Report:
- Total rows before cleaning.
- Missing title count.
- Missing body count.
- Missing label count.
- Invalid label count.
- Duplicate rows.
- Duplicate normalized article texts.
- Class counts before and after cleaning.
- Text-length distribution.
- Any source metadata available.

Do not silently discard records without recording the reason and count.

## 4. Preprocessing

Recommended initial approach:
- Convert null values safely.
- Normalize whitespace.
- Combine title and body with a clear separator or title prefix.
- Preserve negation and meaningful punctuation where useful.
- Avoid aggressive stemming/lemmatization unless experimentally justified.
- Avoid preprocessing differences between train and inference.

Do not include label, ID, publisher metadata or other leakage fields in text features.

## 5. Split design

Minimum:
- Stratified train/test split.
- Fixed random seed.
- Test split held out until final evaluation.
- Deduplicate before splitting to reduce identical-text leakage.

Preferred if feasible:
- Group near-duplicates together before splitting.
- Source-aware or time-aware test if trustworthy publisher/date metadata exists.
- Report both random stratified results and a more difficult source/time-aware result when feasible.

Do not claim source-aware evaluation if the dataset does not contain usable source metadata.

## 6. Feature extraction

Baseline:
- `TfidfVectorizer`
- word n-grams `(1, 2)`
- tune `min_df`, `max_features`, `max_df` based on resource limits
- sparse matrix representation

All vectorizer fitting must occur inside the training pipeline or on training data only.

## 7. Models

Train at least:
1. Multinomial Naive Bayes.
2. Logistic Regression.

Use a reproducible pipeline. Record all hyperparameters.

Select final model based on held-out metrics and resource constraints. Do not select based on a desired accuracy number.

## 8. Evaluation

Required:
- Accuracy
- Macro precision
- Macro recall
- Macro F1
- Per-class precision, recall and F1
- Confusion matrix
- Classification report

Optional:
- ROC-AUC, only if correctly computed from suitable continuous scores and class ordering is known.
- Calibration curve / Brier score if probability calibration is implemented.
- Threshold analysis.

Report the exact test set size and class distribution.

## 9. Probability and uncertainty

`predict_proba` values are model-estimated probabilities, not truth confidence.

If calibration is not performed and evaluated, label values as **model-estimated probability**.

An uncertainty state may be derived from a documented threshold or margin policy. Record:
- threshold(s)
- validation method used to choose them
- fraction of examples routed to uncertain
- performance at selected threshold

Do not invent a threshold and describe it as scientifically validated.

## 10. Explainability

For Logistic Regression with TF-IDF:
- Show influential weighted terms for the predicted class where feasible.
- Prefer a local explanation based on the submitted text's non-zero features and model coefficients.
- Explain that these are model-associated text features, not evidence of truth.
- Do not label generic sensational words as proof of fabrication.

## 11. Reproducibility outputs

Save:
- training configuration
- dataset checksum
- model artifacts
- vectorizer artifact
- metrics JSON
- confusion matrix image
- classification report
- environment/package versions
- training log

Suggested command:
`python -m app.ml.train --data backend/data/WELFake_Dataset.csv`

Adapt command to actual repository structure and document the exact working command.

## 12. Baseline acceptance

- Dataset loads and schema is validated.
- Data audit report is generated.
- Train/test split is reproducible.
- No test leakage through vectorizer fitting.
- Two models are compared.
- Metrics are calculated from held-out data.
- Final artifacts load in a fresh backend process.
- Same input + same model version yields stable output.
- Metrics are not fabricated or copied from publications.
