"""ML artifact loading, verification, prediction, and deterministic explanation service."""

from __future__ import annotations

import hashlib
import json
from collections import OrderedDict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from uuid import uuid4

import joblib
import numpy as np

from app.ml.preprocessing import PREPROCESSING_VERSION, combine_title_and_text

DISCLAIMER_TEXT = (
    "This is an automated model prediction based on patterns in a labelled dataset. "
    "It may be wrong, biased or outdated. Verify important claims using reliable, independent sources."
)
EXPLANATION_NOTICE = (
    "These signals describe patterns used by the classifier. "
    "They do not prove that the claims are true or false."
)


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


class ModelService:
    def __init__(self, artifacts_dir: Path, max_cache_size: int = 500) -> None:
        self.artifacts_dir = artifacts_dir
        self.max_cache_size = max_cache_size
        self.is_ready: bool = False
        self.load_error: Optional[str] = None

        self.vectorizer: Any = None
        self.classifier: Any = None
        self.metadata: Dict[str, Any] = {}
        self.metrics: Dict[str, Any] = {}
        self.model_name: Optional[str] = None
        self.model_version: Optional[str] = None
        self.feature_names: Optional[np.ndarray] = None
        self._recent_cache: OrderedDict[str, Tuple[str, str]] = OrderedDict()

    def load(self) -> None:
        vec_path = self.artifacts_dir / "vectorizer.joblib"
        clf_path = self.artifacts_dir / "classifier.joblib"
        meta_path = self.artifacts_dir / "metadata.json"
        metrics_path = self.artifacts_dir / "metrics.json"

        required = [vec_path, clf_path, meta_path, metrics_path]
        missing = [p.name for p in required if not p.exists()]
        if missing:
            self.is_ready = False
            self.load_error = f"Missing required model artifacts: {', '.join(missing)}"
            return

        try:
            metadata = json.loads(meta_path.read_text(encoding="utf-8"))
            metrics = json.loads(metrics_path.read_text(encoding="utf-8"))

            if metadata.get("preprocessing_version") != PREPROCESSING_VERSION:
                self.is_ready = False
                self.load_error = "Preprocessing version mismatch between artifacts and runtime."
                return

            expected_hashes = metadata.get("artifact_hashes", {})
            if expected_hashes:
                if _sha256_file(vec_path) != expected_hashes.get("vectorizer.joblib"):
                    self.is_ready = False
                    self.load_error = "Vectorizer artifact checksum verification failed."
                    return
                if _sha256_file(clf_path) != expected_hashes.get("classifier.joblib"):
                    self.is_ready = False
                    self.load_error = "Classifier artifact checksum verification failed."
                    return

            vectorizer = joblib.load(vec_path)
            classifier = joblib.load(clf_path)

            if not hasattr(vectorizer, "transform") or not hasattr(classifier, "predict_proba"):
                self.is_ready = False
                self.load_error = "Loaded artifacts do not implement required scikit-learn interfaces."
                return

            self.vectorizer = vectorizer
            self.classifier = classifier
            self.metadata = metadata
            self.metrics = metrics
            self.model_name = metadata.get("model_name")
            self.model_version = metadata.get("model_version")
            self.feature_names = vectorizer.get_feature_names_out()
            self.is_ready = True
            self.load_error = None
        except Exception:
            self.is_ready = False
            self.load_error = "Failed to load ML artifacts."

    def get_metrics(self) -> Dict[str, Any]:
        metrics_path = self.artifacts_dir / "metrics.json"
        if self.metrics:
            return self.metrics
        if metrics_path.exists():
            try:
                return json.loads(metrics_path.read_text(encoding="utf-8"))
            except Exception:
                pass
        return {
            "model_name": None,
            "model_version": None,
            "dataset": "WELFake",
            "evaluation_split": "stratified_holdout_80_20",
            "test_size": 0,
            "metrics": {
                "accuracy": None,
                "macro_precision": None,
                "macro_recall": None,
                "macro_f1": None,
            },
            "metrics_status": "not_trained",
        }

    def predict(self, title: Optional[str], text: str) -> Dict[str, Any]:
        if not self.is_ready:
            raise RuntimeError("ML model is not ready.")

        combined = combine_title_and_text(title, text)
        X_vec = self.vectorizer.transform([combined])
        proba = self.classifier.predict_proba(X_vec)[0]
        classes = list(self.classifier.classes_)

        idx_fake = classes.index(0)
        idx_real = classes.index(1)
        p_fake = float(proba[idx_fake])
        p_real = float(proba[idx_real])

        margin_threshold = float(
            self.metadata.get("uncertainty_policy", {}).get("margin_threshold", 0.15)
        )
        margin = abs(p_real - p_fake)

        if margin < margin_threshold:
            prediction = "UNCERTAIN"
            confidence_band = "needs_further_review"
            model_probability = round(max(p_real, p_fake), 4)
        elif p_real >= p_fake:
            prediction = "REAL"
            confidence_band = "model_signal"
            model_probability = round(p_real, 4)
        else:
            prediction = "FAKE"
            confidence_band = "model_signal"
            model_probability = round(p_fake, 4)

        analysis_id = str(uuid4())
        self._cache_analysis(analysis_id, combined, prediction)

        return {
            "analysis_id": analysis_id,
            "prediction": prediction,
            "model_probability": model_probability,
            "probability_label": "model_estimated_probability",
            "confidence_band": confidence_band,
            "model_name": self.model_name or "unknown",
            "model_version": self.model_version or "unknown",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "disclaimer": DISCLAIMER_TEXT,
        }

    def _cache_analysis(self, analysis_id: str, combined_text: str, prediction: str) -> None:
        self._recent_cache[analysis_id] = (combined_text, prediction)
        self._recent_cache.move_to_end(analysis_id)
        while len(self._recent_cache) > self.max_cache_size:
            self._recent_cache.popitem(last=False)

    def explain(
        self,
        analysis_id: Optional[str] = None,
        title: Optional[str] = None,
        text: Optional[str] = None,
        top_k: int = 10,
    ) -> Dict[str, Any]:
        if not self.is_ready:
            raise RuntimeError("ML model is not ready.")

        combined: Optional[str] = None
        predicted_label: Optional[str] = None

        if analysis_id and analysis_id in self._recent_cache:
            combined, predicted_label = self._recent_cache[analysis_id]
        elif text and text.strip():
            combined = combine_title_and_text(title, text)
            analysis_id = analysis_id or str(uuid4())
        else:
            raise KeyError("Analysis ID not found in active session and no text provided.")

        X_vec = self.vectorizer.transform([combined])
        nonzero_idx = X_vec.nonzero()[1]

        if len(nonzero_idx) == 0:
            return {
                "analysis_id": analysis_id,
                "explanation_type": "linear_model_feature_contribution",
                "items": [],
                "notice": EXPLANATION_NOTICE,
            }

        if predicted_label is None:
            proba = self.classifier.predict_proba(X_vec)[0]
            classes = list(self.classifier.classes_)
            p_fake = float(proba[classes.index(0)])
            p_real = float(proba[classes.index(1)])
            predicted_label = "REAL" if p_real >= p_fake else "FAKE"

        items: List[Dict[str, Any]] = []
        # LogisticRegression linear contribution: tfidf_value * coef_[0][feature_idx]
        # Note: coef_[0] corresponds to class 1 (REAL) in binary LogisticRegression
        if hasattr(self.classifier, "coef_"):
            coefs = self.classifier.coef_[0]
            row_data = X_vec[0]
            contributions: List[Tuple[str, float]] = []
            for idx in nonzero_idx:
                val = float(row_data[0, idx])
                contrib = val * float(coefs[idx])
                contributions.append((str(self.feature_names[idx]), contrib))

            contributions.sort(key=lambda x: abs(x[1]), reverse=True)
            for term, contrib in contributions[:top_k]:
                if predicted_label == "REAL":
                    direction = "toward_predicted_class" if contrib >= 0 else "toward_opposite_class"
                elif predicted_label == "FAKE":
                    direction = "toward_predicted_class" if contrib <= 0 else "toward_opposite_class"
                else:
                    direction = "toward_real" if contrib >= 0 else "toward_fake"

                items.append(
                    {
                        "term": term,
                        "contribution": round(abs(contrib), 4),
                        "direction": direction,
                    }
                )
        elif hasattr(self.classifier, "feature_log_prob_"):
            # MultinomialNB fallback: log-likelihood ratio between class 1 and class 0
            classes = list(self.classifier.classes_)
            idx_real = classes.index(1)
            idx_fake = classes.index(0)
            log_diff = self.classifier.feature_log_prob_[idx_real] - self.classifier.feature_log_prob_[idx_fake]
            row_data = X_vec[0]
            contributions = [
                (str(self.feature_names[idx]), float(row_data[0, idx]) * float(log_diff[idx]))
                for idx in nonzero_idx
            ]
            contributions.sort(key=lambda x: abs(x[1]), reverse=True)
            for term, contrib in contributions[:top_k]:
                if predicted_label == "REAL":
                    direction = "toward_predicted_class" if contrib >= 0 else "toward_opposite_class"
                elif predicted_label == "FAKE":
                    direction = "toward_predicted_class" if contrib <= 0 else "toward_opposite_class"
                else:
                    direction = "toward_real" if contrib >= 0 else "toward_fake"

                items.append(
                    {
                        "term": term,
                        "contribution": round(abs(contrib), 4),
                        "direction": direction,
                    }
                )

        return {
            "analysis_id": analysis_id,
            "explanation_type": "linear_model_feature_contribution",
            "items": items,
            "notice": EXPLANATION_NOTICE,
        }
