import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import * as api from "../services/api";

vi.mock("../services/api", async () => {
  const actual = await vi.importActual<typeof import("../services/api")>("../services/api");
  return {
    ...actual,
    predictNews: vi.fn(),
    explainPrediction: vi.fn(),
    getModelMetrics: vi.fn(),
  };
});

describe("TRUTHLENS AI Frontend", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it("renders landing page with exact hero copy and CTA", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText("Before You Believe It, Put It to the Test.")).toBeInTheDocument();
    expect(screen.getByText("Three Layers. Clearer Decisions.")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Analyze News/i }).length).toBeGreaterThan(0);
  });

  it("validates empty and too-short input on /analyze", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/analyze"]}>
        <App />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /Analyze News/i }));
    expect(screen.getByText("Please paste article text before analyzing.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Article Text"), "Too short");
    await user.click(screen.getByRole("button", { name: /Analyze News/i }));
    expect(
      screen.getByText("This text may be too short for a meaningful analysis. Add more context.")
    ).toBeInTheDocument();
  });

  it("submits valid article, renders prediction result, caveat, and unavailable evidence", async () => {
    const user = userEvent.setup();
    vi.mocked(api.predictNews).mockResolvedValue({
      analysis_id: "test-uuid-123",
      prediction: "REAL",
      model_probability: 0.912,
      probability_label: "model_estimated_probability",
      confidence_band: "model_signal",
      model_name: "tfidf-logistic-regression",
      model_version: "1.0.0",
      created_at: "2026-12-18T15:00:00Z",
      disclaimer: "This is an automated model prediction.",
    });
    vi.mocked(api.explainPrediction).mockResolvedValue({
      analysis_id: "test-uuid-123",
      explanation_type: "linear_model_feature_contribution",
      items: [{ term: "reuters", contribution: 0.145, direction: "toward_predicted_class" }],
      notice: "These signals describe patterns used by the classifier. They do not prove that the claims are true or false.",
    });

    render(
      <MemoryRouter initialEntries={["/analyze"]}>
        <App />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText("Article Text"),
      "WASHINGTON (Reuters) - Officials released the quarterly economic report on Wednesday morning."
    );
    await user.click(screen.getByRole("button", { name: /Analyze News/i }));

    await waitFor(() => {
      expect(screen.getByText("Analysis Results")).toBeInTheDocument();
    });

    expect(screen.getByText("Model predicts REAL-like")).toBeInTheDocument();
    expect(screen.getByText("91.2%")).toBeInTheDocument();
    expect(screen.getByText("Independent source verification is currently unavailable.")).toBeInTheDocument();
    expect(screen.getByText("reuters")).toBeInTheDocument();
  });

  it("shows API error state when prediction fails", async () => {
    const user = userEvent.setup();
    vi.mocked(api.predictNews).mockRejectedValue(
      new api.ApiClientError(
        "The ML model is currently unavailable. Please try again later.",
        "MODEL_UNAVAILABLE",
        503
      )
    );

    render(
      <MemoryRouter initialEntries={["/analyze"]}>
        <App />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText("Article Text"),
      "This is a sufficiently long news article text for testing the error state."
    );
    await user.click(screen.getByRole("button", { name: /Analyze News/i }));

    await waitFor(() => {
      expect(screen.getByText("Model Unavailable")).toBeInTheDocument();
    });
  });

  it("renders empty history and dashboard offline metrics", async () => {
    vi.mocked(api.getModelMetrics).mockResolvedValue({
      model_name: "tfidf-logistic-regression",
      model_version: "1.0.0",
      dataset: "WELFake",
      evaluation_split: "stratified_holdout_80_20",
      test_size: 12734,
      metrics: {
        accuracy: 0.960814,
        macro_precision: 0.960178,
        macro_recall: 0.960863,
        macro_f1: 0.960503,
        roc_auc: 0.993638,
      },
      metrics_status: "evaluated",
    });

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("96.08%")).toBeInTheDocument();
    });
    expect(
      screen.getByText("Offline test-set metrics do not represent guaranteed accuracy on future news articles.")
    ).toBeInTheDocument();
  });
});
