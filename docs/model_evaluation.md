# Model Evaluation Report

## Training Configuration
- **Command:** `python -m app.ml.train --data data/WELFake_Dataset.csv --artifacts artifacts`
- **Split:** Stratified 80/20 holdout (`random_state=42`)
- **Train Size:** 50,936 articles
- **Test Size:** 12,734 articles
- **Features:** `TfidfVectorizer(ngram_range=(1, 2), min_df=5, max_df=0.95, max_features=100000, sublinear_tf=True)`

## Model Comparison (Held-Out Test Set: 12,734 articles)

| Model | Accuracy | Macro Precision | Macro Recall | Macro F1 | ROC-AUC | Train Time |
|---|---:|---:|---:|---:|---:|---:|
| `tfidf-multinomial-nb` | 0.8796 | 0.8782 | 0.8806 | 0.8790 | 0.9474 | 0.31s |
| `tfidf-logistic-regression` | 0.9608 | 0.9602 | 0.9609 | 0.9605 | 0.9936 | 6.65s |

## Selected Model: `tfidf-logistic-regression` (v1.0.0)
- **Accuracy:** 0.960814 (96.08%)
- **Macro Precision:** 0.960178
- **Macro Recall:** 0.960863
- **Macro F1:** 0.960503
- **ROC-AUC:** 0.993638
- **Brier Score:** 0.035764

### Per-Class Performance
- **FAKE (0)** (`support=6,958`): Precision `0.9677`, Recall `0.9603`, F1 `0.9640`
- **REAL (1)** (`support=5,776`): Precision `0.9527`, Recall `0.9614`, F1 `0.9570`

### Confusion Matrix (`backend/artifacts/confusion_matrix.png`)
- True FAKE predicted FAKE: `6,682` | True FAKE predicted REAL: `276`
- True REAL predicted FAKE: `223` | True REAL predicted REAL: `5,553`
