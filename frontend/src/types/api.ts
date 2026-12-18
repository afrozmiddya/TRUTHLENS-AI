export type PredictionLabel = "REAL" | "FAKE" | "UNCERTAIN";

export interface HealthResponse {
  status: string;
  model_ready: boolean;
  model_name: string | null;
  model_version: string | null;
}

export interface PredictRequest {
  title?: string;
  text: string;
}

export interface PredictResponse {
  analysis_id: string;
  prediction: PredictionLabel;
  model_probability: number;
  probability_label: "model_estimated_probability";
  confidence_band: string;
  model_name: string;
  model_version: string;
  created_at: string;
  disclaimer: string;
}

export interface ExplainRequest {
  analysis_id?: string;
  title?: string;
  text?: string;
}

export interface ExplanationItem {
  term: string;
  contribution: number;
  direction:
    | "toward_predicted_class"
    | "toward_opposite_class"
    | "toward_real"
    | "toward_fake";
}

export interface ExplainResponse {
  analysis_id: string;
  explanation_type: string;
  items: ExplanationItem[];
  notice: string;
}

export interface PerClassMetrics {
  label_id: number;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface ModelComparisonRow {
  model_name: string;
  accuracy: number;
  macro_precision: number;
  macro_recall: number;
  macro_f1: number;
  roc_auc: number;
  train_time_seconds: number;
}

export interface MetricsResponse {
  model_name: string | null;
  model_version: string | null;
  dataset: string;
  evaluation_split: string;
  test_size: number;
  train_size?: number | null;
  random_seed?: number | null;
  metrics: {
    accuracy: number | null;
    macro_precision: number | null;
    macro_recall: number | null;
    macro_f1: number | null;
    roc_auc?: number | null;
    brier_score?: number | null;
  };
  per_class?: Record<string, PerClassMetrics> | null;
  confusion_matrix?: number[][] | null;
  model_comparison?: ModelComparisonRow[] | null;
  metrics_status: "evaluated" | "not_trained";
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    request_id: string;
  };
}

export interface HistoryRecord {
  analysisId: string;
  createdAt: string;
  title?: string;
  textPreview: string;
  prediction: PredictionLabel;
  modelProbability: number;
  confidenceBand: string;
  modelName: string;
  modelVersion: string;
  disclaimer: string;
  explanationItems?: ExplanationItem[];
  explanationNotice?: string;
}
