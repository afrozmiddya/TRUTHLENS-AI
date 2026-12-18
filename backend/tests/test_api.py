from pathlib import Path
from fastapi.testclient import TestClient

from app.main import app
from app.services.model_service import ModelService


def test_health_and_metrics_endpoints():
    with TestClient(app) as client:
        h = client.get("/api/health")
        assert h.status_code == 200
        h_json = h.json()
        assert h_json["status"] == "ok"
        assert h_json["model_ready"] is True
        assert h_json["model_name"] == "tfidf-logistic-regression"

        m = client.get("/api/model/metrics")
        assert m.status_code == 200
        m_json = m.json()
        assert m_json["metrics_status"] == "evaluated"
        assert m_json["test_size"] > 0
        assert m_json["metrics"]["accuracy"] is not None
        assert len(m_json["model_comparison"]) == 2


def test_predict_and_explain_flow():
    with TestClient(app) as client:
        payload = {
            "title": "Central bank releases quarterly economic outlook",
            "text": (
                "Officials reported today that inflation eased slightly over the past quarter "
                "according to preliminary figures published by the national statistics agency."
            ),
        }
        p = client.post("/api/predict", json=payload)
        assert p.status_code == 200
        data = p.json()
        assert data["prediction"] in {"REAL", "FAKE", "UNCERTAIN"}
        assert data["probability_label"] == "model_estimated_probability"
        assert "analysis_id" in data
        assert "disclaimer" in data

        e = client.post("/api/explain", json={"analysis_id": data["analysis_id"]})
        assert e.status_code == 200
        e_data = e.json()
        assert e_data["analysis_id"] == data["analysis_id"]
        assert isinstance(e_data["items"], list)
        assert len(e_data["items"]) > 0


def test_predict_validation_errors():
    with TestClient(app) as client:
        # Empty text
        r_empty = client.post("/api/predict", json={"title": "Test", "text": "   "})
        assert r_empty.status_code == 422
        assert r_empty.json()["error"]["code"] == "VALIDATION_ERROR"

        # Too short
        r_short = client.post("/api/predict", json={"text": "Too short."})
        assert r_short.status_code == 422
        assert r_short.json()["error"]["code"] == "TEXT_TOO_SHORT"

        # Oversized
        r_long = client.post("/api/predict", json={"text": "word " * 15000})
        assert r_long.status_code == 413
        assert r_long.json()["error"]["code"] == "TEXT_TOO_LONG"

        # Malformed JSON
        r_bad = client.post("/api/predict", content="{not-json", headers={"Content-Type": "application/json"})
        assert r_bad.status_code == 422
        assert "error" in r_bad.json()


def test_model_unavailable_returns_503(tmp_path: Path):
    with TestClient(app) as client:
        original_service = app.state.model_service
        unready = ModelService(tmp_path)
        unready.load()
        app.state.model_service = unready
        try:
            r = client.post(
                "/api/predict",
                json={"text": "This is a long enough article body to pass validation checks."},
            )
            assert r.status_code == 503
            assert r.json()["error"]["code"] == "MODEL_UNAVAILABLE"
        finally:
            app.state.model_service = original_service
