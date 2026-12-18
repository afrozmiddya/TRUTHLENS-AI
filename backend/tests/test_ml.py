from pathlib import Path
import pandas as pd
import pytest

from app.ml.preprocessing import combine_title_and_text, normalize_text
from app.ml.train import audit_and_clean_dataset
from app.services.model_service import ModelService


def test_normalize_text_handles_null_and_whitespace():
    assert normalize_text(None) == ""
    assert normalize_text("   \n\t  ") == ""
    assert normalize_text("  Hello   world\n\tnews  ") == "Hello world news"


def test_combine_title_and_text():
    assert combine_title_and_text("Breaking", "Story body") == "Breaking . Story body"
    assert combine_title_and_text(None, "Only body") == "Only body"
    assert combine_title_and_text("Only title", None) == "Only title"


def test_audit_and_clean_dataset_removes_invalid_and_duplicates():
    df = pd.DataFrame(
        {
            "title": ["Title A", "Title A", "Title B", None, "Short"],
            "text": [
                "This is a sufficiently long article body one.",
                "This is a sufficiently long article body one.",
                "Another distinct long article body two.",
                "Valid body without title is still valid here.",
                "x",
            ],
            "label": [0, 0, 1, 99, 1],
        }
    )
    clean_df, audit = audit_and_clean_dataset(df)
    assert audit["total_rows_raw"] == 5
    assert audit["invalid_label_count"] == 1
    assert audit["empty_or_too_short_count"] == 1
    assert audit["normalized_text_duplicate_count"] == 1
    assert audit["rows_after_cleaning"] == 2
    assert set(clean_df["label"].tolist()) == {0, 1}


def test_model_service_loads_and_predicts_deterministically():
    artifacts_dir = Path(__file__).resolve().parent.parent / "artifacts"
    service = ModelService(artifacts_dir)
    service.load()
    assert service.is_ready is True
    assert service.model_name == "tfidf-logistic-regression"

    sample_text = (
        "WASHINGTON (Reuters) - The Federal Reserve held interest rates steady on Wednesday "
        "while signaling that economic growth remains moderate and inflation expectations are stable."
    )
    res1 = service.predict(title="Fed holds interest rates steady", text=sample_text)
    res2 = service.predict(title="Fed holds interest rates steady", text=sample_text)

    assert res1["prediction"] in {"REAL", "FAKE", "UNCERTAIN"}
    assert 0.0 <= res1["model_probability"] <= 1.0
    assert res1["prediction"] == res2["prediction"]
    assert res1["model_probability"] == res2["model_probability"]
    assert res1["analysis_id"] != res2["analysis_id"]

    exp = service.explain(analysis_id=res1["analysis_id"])
    assert exp["explanation_type"] == "linear_model_feature_contribution"
    assert len(exp["items"]) > 0


def test_model_service_missing_artifacts_marks_unready(tmp_path: Path):
    service = ModelService(tmp_path)
    service.load()
    assert service.is_ready is False
    assert service.load_error is not None
