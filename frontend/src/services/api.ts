import type {
  ApiErrorEnvelope,
  ExplainRequest,
  ExplainResponse,
  HealthResponse,
  MetricsResponse,
  PredictRequest,
  PredictResponse,
} from "../types/api";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, "") ||
  "http://localhost:8000";

export class ApiClientError extends Error {
  code: string;
  status: number;
  requestId?: string;

  constructor(message: string, code: string, status: number, requestId?: string) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.requestId = requestId;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw new ApiClientError(
      "We couldn't reach the analysis service. Check your connection and try again.",
      "NETWORK_ERROR",
      0
    );
  }

  if (!response.ok) {
    let errorBody: ApiErrorEnvelope | null = null;
    try {
      errorBody = (await response.json()) as ApiErrorEnvelope;
    } catch {
      // ignore non-json error body
    }
    const code = errorBody?.error?.code || "HTTP_ERROR";
    const message =
      errorBody?.error?.message ||
      (response.status === 503
        ? "The ML model is currently unavailable. Please try again later."
        : "An unexpected error occurred while processing your request.");
    throw new ApiClientError(message, code, response.status, errorBody?.error?.request_id);
  }

  return (await response.json()) as T;
}

export function getHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/api/health");
}

export function getModelMetrics(): Promise<MetricsResponse> {
  return requestJson<MetricsResponse>("/api/model/metrics");
}

export function predictNews(payload: PredictRequest): Promise<PredictResponse> {
  return requestJson<PredictResponse>("/api/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function explainPrediction(payload: ExplainRequest): Promise<ExplainResponse> {
  return requestJson<ExplainResponse>("/api/explain", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
