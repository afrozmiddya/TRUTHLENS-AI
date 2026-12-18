"""Reproducible ML training, auditing, and evaluation pipeline for TRUTHLENS AI."""

from __future__ import annotations

import argparse
import hashlib
import json
import platform
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Tuple

import joblib
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB

from app.ml.preprocessing import PREPROCESSING_VERSION, combine_title_and_text

MODEL_VERSION = "1.0.0"
RANDOM_SEED = 42
TEST_SIZE = 0.2
LABEL_MAPPING = {"0": "FAKE", "1": "REAL"}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def evaluate_model(
    name: str,
    model: Any,
    X_test_vec: Any,
    y_test: np.ndarray,
    train_time_sec: float,
) -> Dict[str, Any]:
    t0 = time.perf_counter()
    y_pred = model.predict(X_test_vec)
    y_proba = model.predict_proba(X_test_vec)
    eval_time_sec = time.perf_counter() - t0

    acc = float(accuracy_score(y_test, y_pred))
    macro_p, macro_r, macro_f1, _ = precision_recall_fscore_support(
        y_test, y_pred, average="macro", zero_division=0
    )
    per_p, per_r, per_f1, per_sup = precision_recall_fscore_support(
        y_test, y_pred, labels=[0, 1], average=None, zero_division=0
    )
    cm = confusion_matrix(y_test, y_pred, labels=[0, 1])

    # Class 1 = REAL
    classes = list(model.classes_)
    pos_idx = classes.index(1)
    roc_auc = float(roc_auc_score(y_test, y_proba[:, pos_idx]))
    brier = float(brier_score_loss(y_test, y_proba[:, pos_idx]))

    report_text = classification_report(
        y_test, y_pred, labels=[0, 1], target_names=["FAKE (0)", "REAL (1)"], digits=4
    )

    return {
        "model_key": name,
        "accuracy": round(acc, 6),
        "macro_precision": round(float(macro_p), 6),
        "macro_recall": round(float(macro_r), 6),
        "macro_f1": round(float(macro_f1), 6),
        "roc_auc": round(roc_auc, 6),
        "brier_score": round(brier, 6),
        "per_class": {
            "FAKE": {
                "label_id": 0,
                "precision": round(float(per_p[0]), 6),
                "recall": round(float(per_r[0]), 6),
                "f1": round(float(per_f1[0]), 6),
                "support": int(per_sup[0]),
            },
            "REAL": {
                "label_id": 1,
                "precision": round(float(per_p[1]), 6),
                "recall": round(float(per_r[1]), 6),
                "f1": round(float(per_f1[1]), 6),
                "support": int(per_sup[1]),
            },
        },
        "confusion_matrix": cm.tolist(),
        "train_time_seconds": round(train_time_sec, 3),
        "eval_time_seconds": round(eval_time_sec, 3),
        "classification_report": report_text,
    }


def save_confusion_matrix_plot(cm: list[list[int]], model_title: str, out_path: Path) -> None:
    fig, ax = plt.subplots(figsize=(6.4, 5.2), dpi=150)
    fig.patch.set_facecolor("#07111F")
    ax.set_facecolor("#0D1B2A")

    sns.heatmap(
        np.array(cm),
        annot=True,
        fmt=",d",
        cmap="Blues",
        cbar=True,
        xticklabels=["Predicted FAKE (0)", "Predicted REAL (1)"],
        yticklabels=["Actual FAKE (0)", "Actual REAL (1)"],
        ax=ax,
        annot_kws={"size": 12, "weight": "bold"},
    )
    ax.set_title(f"Confusion Matrix — {model_title} (Held-Out Test)", color="#F4F7FB", pad=14, fontsize=12)
    ax.tick_params(colors="#F4F7FB", labelsize=10)
    cbar = ax.collections[0].colorbar
    cbar.ax.tick_params(colors="#9AABBD")

    plt.tight_layout()
    plt.savefig(out_path, facecolor=fig.get_facecolor())
    plt.close(fig)


def audit_and_clean_dataset(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    required_cols = {"title", "text", "label"}
    lower_map = {c.lower().strip(): c for c in df.columns}
    if not required_cols.issubset(set(lower_map.keys())):
        raise ValueError(f"Dataset missing required columns {required_cols}. Found: {list(df.columns)}")

    df = df.rename(
        columns={
            lower_map["title"]: "title",
            lower_map["text"]: "text",
            lower_map["label"]: "label",
        }
    )

    total_rows_raw = int(len(df))
    missing_title_count = int(df["title"].isna().sum())
    missing_text_count = int(df["text"].isna().sum())
    missing_label_count = int(df["label"].isna().sum())

    # Raw label distribution before cleaning
    raw_label_counts = {str(k): int(v) for k, v in df["label"].value_counts(dropna=False).to_dict().items()}

    # Validate labels (keep only 0 and 1)
    df_valid_label = df.dropna(subset=["label"]).copy()
    numeric_labels = pd.to_numeric(df_valid_label["label"], errors="coerce")
    valid_mask = numeric_labels.isin([0, 1])
    invalid_label_count = int((~valid_mask).sum())
    df_valid_label = df_valid_label.loc[valid_mask].copy()
    df_valid_label["label"] = numeric_labels.loc[valid_mask].astype(int)

    # Combine title + text consistently
    df_valid_label["combined_text"] = [
        combine_title_and_text(t, b)
        for t, b in zip(df_valid_label["title"].tolist(), df_valid_label["text"].tolist())
    ]

    non_empty_mask = df_valid_label["combined_text"].str.len() >= 10
    empty_or_too_short_count = int((~non_empty_mask).sum())
    df_non_empty = df_valid_label.loc[non_empty_mask].copy()

    # Exact duplicate rows on (title, text, label)
    exact_duplicate_count = int(df_non_empty.duplicated(subset=["title", "text", "label"]).sum())

    # Normalized combined_text duplicates (to prevent train/test leakage)
    df_non_empty["norm_key"] = df_non_empty["combined_text"].str.lower()
    normalized_duplicate_count = int(df_non_empty.duplicated(subset=["norm_key"]).sum())

    df_clean = df_non_empty.drop_duplicates(subset=["norm_key"], keep="first").copy()
    rows_after_cleaning = int(len(df_clean))

    char_lengths = df_clean["combined_text"].str.len()
    word_counts = df_clean["combined_text"].str.split().str.len()

    clean_label_counts = {
        "FAKE (0)": int((df_clean["label"] == 0).sum()),
        "REAL (1)": int((df_clean["label"] == 1).sum()),
    }

    audit = {
        "total_rows_raw": total_rows_raw,
        "missing_title_count": missing_title_count,
        "missing_text_count": missing_text_count,
        "missing_label_count": missing_label_count,
        "invalid_label_count": invalid_label_count,
        "empty_or_too_short_count": empty_or_too_short_count,
        "exact_duplicate_count": exact_duplicate_count,
        "normalized_text_duplicate_count": normalized_duplicate_count,
        "rows_removed_total": total_rows_raw - rows_after_cleaning,
        "rows_after_cleaning": rows_after_cleaning,
        "raw_class_distribution": raw_label_counts,
        "clean_class_distribution": clean_label_counts,
        "text_char_length_stats": {
            "min": int(char_lengths.min()),
            "median": float(char_lengths.median()),
            "mean": round(float(char_lengths.mean()), 2),
            "p95": float(np.percentile(char_lengths, 95)),
            "max": int(char_lengths.max()),
        },
        "text_word_count_stats": {
            "min": int(word_counts.min()),
            "median": float(word_counts.median()),
            "mean": round(float(word_counts.mean()), 2),
            "p95": float(np.percentile(word_counts, 95)),
            "max": int(word_counts.max()),
        },
        "source_metadata_available": False,
        "source_metadata_note": "WELFake CSV contains title, text, and label only; no reliable publisher or timestamp column is present.",
    }
    return df_clean[["combined_text", "label"]].reset_index(drop=True), audit


def run_training(data_path: Path, artifacts_dir: Path) -> None:
    if not data_path.exists():
        raise FileNotFoundError(f"Dataset not found at {data_path}")

    artifacts_dir.mkdir(parents=True, exist_ok=True)
    print(f"Loading dataset: {data_path}")
    dataset_sha256 = sha256_file(data_path)
    df_raw = pd.read_csv(data_path)

    print("Auditing and cleaning dataset...")
    df_clean, audit = audit_and_clean_dataset(df_raw)
    audit["dataset_file_sha256"] = dataset_sha256
    print(f"Rows: raw={audit['total_rows_raw']:,} -> clean={audit['rows_after_cleaning']:,} (removed {audit['rows_removed_total']:,})")

    X = df_clean["combined_text"].values
    y = df_clean["label"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_SEED, stratify=y
    )
    print(f"Stratified split: train={len(X_train):,}, test={len(X_test):,}")

    tfidf_config = {
        "ngram_range": [1, 2],
        "min_df": 5,
        "max_df": 0.95,
        "max_features": 100000,
        "sublinear_tf": True,
        "lowercase": True,
        "strip_accents": None,
    }
    vectorizer = TfidfVectorizer(
        ngram_range=tuple(tfidf_config["ngram_range"]),
        min_df=tfidf_config["min_df"],
        max_df=tfidf_config["max_df"],
        max_features=tfidf_config["max_features"],
        sublinear_tf=tfidf_config["sublinear_tf"],
        lowercase=tfidf_config["lowercase"],
    )

    print("Fitting TfidfVectorizer on training split only...")
    t_vec0 = time.perf_counter()
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)
    vec_time = time.perf_counter() - t_vec0
    print(f"TF-IDF matrix shape: train={X_train_vec.shape}, test={X_test_vec.shape} ({vec_time:.2f}s)")

    # Model A: Multinomial Naive Bayes
    print("Training Model A: Multinomial Naive Bayes...")
    nb_params = {"alpha": 1.0, "fit_prior": True}
    nb_model = MultinomialNB(**nb_params)
    t0 = time.perf_counter()
    nb_model.fit(X_train_vec, y_train)
    nb_train_time = time.perf_counter() - t0
    nb_eval = evaluate_model("tfidf-multinomial-nb", nb_model, X_test_vec, y_test, nb_train_time)
    print(f"  NB -> Accuracy: {nb_eval['accuracy']:.4f}, Macro F1: {nb_eval['macro_f1']:.4f}, ROC-AUC: {nb_eval['roc_auc']:.4f}")

    # Model B: Logistic Regression
    print("Training Model B: Logistic Regression...")
    lr_params = {"C": 1.0, "max_iter": 1000, "random_state": RANDOM_SEED, "solver": "lbfgs"}
    lr_model = LogisticRegression(**lr_params)
    t0 = time.perf_counter()
    lr_model.fit(X_train_vec, y_train)
    lr_train_time = time.perf_counter() - t0
    lr_eval = evaluate_model("tfidf-logistic-regression", lr_model, X_test_vec, y_test, lr_train_time)
    print(f"  LR -> Accuracy: {lr_eval['accuracy']:.4f}, Macro F1: {lr_eval['macro_f1']:.4f}, ROC-AUC: {lr_eval['roc_auc']:.4f}")

    # Objective model selection by Macro F1, then Accuracy
    candidates = [
        ("tfidf-multinomial-nb", nb_model, nb_params, nb_eval),
        ("tfidf-logistic-regression", lr_model, lr_params, lr_eval),
    ]
    candidates.sort(key=lambda item: (item[3]["macro_f1"], item[3]["accuracy"]), reverse=True)
    selected_name, selected_model, selected_params, selected_eval = candidates[0]
    print(f"Selected final model: {selected_name} (Macro F1={selected_eval['macro_f1']:.4f})")

    # Save artifacts
    vec_path = artifacts_dir / "vectorizer.joblib"
    clf_path = artifacts_dir / "classifier.joblib"
    joblib.dump(vectorizer, vec_path, compress=3)
    joblib.dump(selected_model, clf_path, compress=3)

    vec_hash = sha256_file(vec_path)
    clf_hash = sha256_file(clf_path)

    cm_path = artifacts_dir / "confusion_matrix.png"
    save_confusion_matrix_plot(selected_eval["confusion_matrix"], selected_name, cm_path)

    # Save dataset audit
    (artifacts_dir / "dataset_audit.json").write_text(json.dumps(audit, indent=2), encoding="utf-8")

    # Save model comparison
    comparison = {
        "evaluated_at_utc": datetime.now(timezone.utc).isoformat(),
        "test_size": int(len(X_test)),
        "train_size": int(len(X_train)),
        "selected_model": selected_name,
        "selection_criterion": "highest_held_out_macro_f1",
        "models": [nb_eval, lr_eval],
    }
    (artifacts_dir / "model_comparison.json").write_text(json.dumps(comparison, indent=2), encoding="utf-8")

    # Save metrics.json (API contract + full evaluation)
    metrics_payload = {
        "model_name": selected_name,
        "model_version": MODEL_VERSION,
        "dataset": "WELFake",
        "dataset_file_sha256": dataset_sha256,
        "evaluation_split": "stratified_holdout_80_20",
        "random_seed": RANDOM_SEED,
        "train_size": int(len(X_train)),
        "test_size": int(len(X_test)),
        "metrics_status": "evaluated",
        "metrics": {
            "accuracy": selected_eval["accuracy"],
            "macro_precision": selected_eval["macro_precision"],
            "macro_recall": selected_eval["macro_recall"],
            "macro_f1": selected_eval["macro_f1"],
            "roc_auc": selected_eval["roc_auc"],
            "brier_score": selected_eval["brier_score"],
        },
        "per_class": selected_eval["per_class"],
        "confusion_matrix": selected_eval["confusion_matrix"],
        "model_comparison": [
            {
                "model_name": m["model_key"],
                "accuracy": m["accuracy"],
                "macro_precision": m["macro_precision"],
                "macro_recall": m["macro_recall"],
                "macro_f1": m["macro_f1"],
                "roc_auc": m["roc_auc"],
                "train_time_seconds": m["train_time_seconds"],
            }
            for m in [nb_eval, lr_eval]
        ],
    }
    (artifacts_dir / "metrics.json").write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")

    # Save metadata.json
    metadata_payload = {
        "model_name": selected_name,
        "model_version": MODEL_VERSION,
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset_name": "WELFake",
        "dataset_source": "https://zenodo.org/records/4561253",
        "dataset_file_sha256": dataset_sha256,
        "target_mapping": LABEL_MAPPING,
        "split_method": "stratified_train_test_split",
        "test_size_fraction": TEST_SIZE,
        "random_seed": RANDOM_SEED,
        "preprocessing_version": PREPROCESSING_VERSION,
        "feature_configuration": tfidf_config,
        "vocabulary_size": int(len(vectorizer.vocabulary_)),
        "classifier_configuration": selected_params,
        "uncertainty_policy": {
            "enabled": True,
            "margin_threshold": 0.15,
            "description": "Predictions with |P(REAL) - P(FAKE)| < 0.15 (i.e. max class probability < 0.575) are flagged as UNCERTAIN / Needs Further Review.",
        },
        "package_versions": {
            "python": platform.python_version(),
            "scikit_learn": sklearn.__version__,
            "pandas": pd.__version__,
            "numpy": np.__version__,
            "joblib": joblib.__version__,
        },
        "artifact_hashes": {
            "vectorizer.joblib": vec_hash,
            "classifier.joblib": clf_hash,
        },
    }
    (artifacts_dir / "metadata.json").write_text(json.dumps(metadata_payload, indent=2), encoding="utf-8")

    # Save human-readable training report
    report_lines = [
        "TRUTHLENS AI — MODEL TRAINING & EVALUATION REPORT",
        "=" * 55,
        f"Timestamp (UTC): {metadata_payload['created_at_utc']}",
        f"Dataset: WELFake (SHA-256: {dataset_sha256})",
        f"Raw rows: {audit['total_rows_raw']:,} | Clean rows: {audit['rows_after_cleaning']:,}",
        f"Train size: {len(X_train):,} | Test size: {len(X_test):,} | Seed: {RANDOM_SEED}",
        f"TF-IDF vocabulary size: {len(vectorizer.vocabulary_):,}",
        "",
        "--- MODEL A: Multinomial Naive Bayes ---",
        nb_eval["classification_report"],
        f"Accuracy: {nb_eval['accuracy']:.4f} | Macro F1: {nb_eval['macro_f1']:.4f} | ROC-AUC: {nb_eval['roc_auc']:.4f}",
        "",
        "--- MODEL B: Logistic Regression ---",
        lr_eval["classification_report"],
        f"Accuracy: {lr_eval['accuracy']:.4f} | Macro F1: {lr_eval['macro_f1']:.4f} | ROC-AUC: {lr_eval['roc_auc']:.4f}",
        "",
        f"SELECTED MODEL: {selected_name}",
    ]
    (artifacts_dir / "training_report.txt").write_text("\n".join(report_lines), encoding="utf-8")
    print(f"All artifacts saved to {artifacts_dir}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Train TRUTHLENS AI fake news classifier.")
    parser.add_argument(
        "--data",
        type=Path,
        default=Path(__file__).resolve().parent.parent.parent / "data" / "WELFake_Dataset.csv",
        help="Path to WELFake_Dataset.csv",
    )
    parser.add_argument(
        "--artifacts",
        type=Path,
        default=Path(__file__).resolve().parent.parent.parent / "artifacts",
        help="Directory to store trained artifacts and reports",
    )
    args = parser.parse_args()
    run_training(args.data, args.artifacts)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
