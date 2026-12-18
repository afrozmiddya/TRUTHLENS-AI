import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getModelMetrics } from "../services/api";
import { getHistory } from "../services/history";
import type { HistoryRecord, MetricsResponse } from "../types/api";
import { MetricCard } from "../components/MetricCard";
import { EmptyState, ErrorState, LoadingState } from "../components/States";
import { StatusBadge } from "../components/StatusBadge";

function fmtPct(val: number | null | undefined): string {
  if (val === null || val === undefined) return "N/A";
  return `${(val * 100).toFixed(2)}%`;
}

export function DashboardPage() {
  const [history] = useState<HistoryRecord[]>(() => getHistory());
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [metricsError, setMetricsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getModelMetrics()
      .then((res) => {
        if (active) setMetrics(res);
      })
      .catch(() => {
        if (active) setMetricsError("Unable to load offline model evaluation metrics.");
      })
      .finally(() => {
        if (active) setLoadingMetrics(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalCount = history.length;
  const realCount = history.filter((h) => h.prediction === "REAL").length;
  const fakeCount = history.filter((h) => h.prediction === "FAKE").length;
  const uncertainCount = history.filter((h) => h.prediction === "UNCERTAIN").length;

  const chartData = [
    { name: "REAL-like", count: realCount, color: "#42B883" },
    { name: "FAKE-like", count: fakeCount, color: "#E16A6A" },
    { name: "Uncertain", count: uncertainCount, color: "#E9B44C" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-[#F4F7FB] sm:text-3xl">Analysis Dashboard</h1>
      <p className="mt-2 text-sm text-[#9AABBD]">
        Review your analysis activity and inspect the model&apos;s offline evaluation.
      </p>

      {/* Summary cards from actual local history */}
      <section aria-label="Local analysis summary" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total Analyses" value={totalCount} sublabel="Local History" />
        <MetricCard label="REAL-like Predictions" value={realCount} />
        <MetricCard label="FAKE-like Predictions" value={fakeCount} />
        <MetricCard label="Uncertain Results" value={uncertainCount} />
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Prediction Distribution */}
        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-base font-semibold text-[#F4F7FB]">Your Prediction Distribution</h2>
          {totalCount === 0 ? (
            <div className="mt-4">
              <EmptyState message="No analyses yet. Submit a news article to start building your history." />
            </div>
          ) : (
            <div className="mt-4 h-64 w-full" aria-label="Prediction distribution chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#9AABBD" fontSize={12} />
                  <YAxis stroke="#9AABBD" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#07111F",
                      border: "1px solid #20364A",
                      borderRadius: "10px",
                      color: "#F4F7FB",
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Offline Model Evaluation */}
        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#F4F7FB]">
              Model Evaluation on Held-Out Test Data
            </h2>
            <span className="rounded-lg border border-[#20364A] bg-[#12263A] px-2.5 py-1 text-xs font-medium text-[#25C7E8]">
              Offline Evaluation
            </span>
          </div>

          {loadingMetrics && (
            <div className="mt-4">
              <LoadingState message="Loading model evaluation metrics..." />
            </div>
          )}

          {metricsError && (
            <div className="mt-4">
              <ErrorState title="Metrics Unavailable" message={metricsError} />
            </div>
          )}

          {metrics && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#20364A] bg-[#12263A]/60 p-3">
                  <span className="text-xs text-[#9AABBD]">Accuracy</span>
                  <p className="mt-1 text-lg font-bold text-[#F4F7FB]">
                    {fmtPct(metrics.metrics.accuracy)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#20364A] bg-[#12263A]/60 p-3">
                  <span className="text-xs text-[#9AABBD]">Precision</span>
                  <p className="mt-1 text-lg font-bold text-[#F4F7FB]">
                    {fmtPct(metrics.metrics.macro_precision)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#20364A] bg-[#12263A]/60 p-3">
                  <span className="text-xs text-[#9AABBD]">Recall</span>
                  <p className="mt-1 text-lg font-bold text-[#F4F7FB]">
                    {fmtPct(metrics.metrics.macro_recall)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#20364A] bg-[#12263A]/60 p-3">
                  <span className="text-xs text-[#9AABBD]">F1-score</span>
                  <p className="mt-1 text-lg font-bold text-[#F4F7FB]">
                    {fmtPct(metrics.metrics.macro_f1)}
                  </p>
                </div>
                {metrics.metrics.roc_auc !== null && metrics.metrics.roc_auc !== undefined && (
                  <div className="rounded-xl border border-[#20364A] bg-[#12263A]/60 p-3">
                    <span className="text-xs text-[#9AABBD]">ROC-AUC</span>
                    <p className="mt-1 text-lg font-bold text-[#F4F7FB]">
                      {metrics.metrics.roc_auc.toFixed(4)}
                    </p>
                  </div>
                )}
                <div className="rounded-xl border border-[#20364A] bg-[#12263A]/60 p-3">
                  <span className="text-xs text-[#9AABBD]">Held-out Test Size</span>
                  <p className="mt-1 text-lg font-bold text-[#F4F7FB]">
                    {metrics.test_size.toLocaleString()}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#9AABBD]">
                Dataset: {metrics.dataset} &middot; Model: {metrics.model_name || "N/A"} (
                {metrics.model_version || "N/A"}) &middot; Split: {metrics.evaluation_split}
              </p>
              <p className="rounded-xl border border-[#20364A] bg-[#12263A]/40 p-3 text-xs text-[#9AABBD]">
                Offline test-set metrics do not represent guaranteed accuracy on future news articles.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Recent Analyses */}
      <section className="mt-8 rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#F4F7FB]">Recent Analyses</h2>
          <Link to="/history" className="text-xs font-medium text-[#25C7E8] hover:underline">
            View all
          </Link>
        </div>

        {history.length === 0 ? (
          <p className="mt-4 text-sm text-[#9AABBD]">
            No analyses yet. Submit a news article to start building your history.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {history.slice(0, 5).map((item) => (
              <Link
                key={item.analysisId}
                to={`/analysis/${item.analysisId}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#20364A] bg-[#12263A]/40 p-4 transition hover:border-[#25C7E8] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#F4F7FB]">
                    {item.title || item.textPreview}
                  </p>
                  <p className="mt-1 text-xs text-[#9AABBD]">
                    {new Date(item.createdAt).toLocaleString()} &middot; Probability:{" "}
                    {(item.modelProbability * 100).toFixed(1)}%
                  </p>
                </div>
                <StatusBadge prediction={item.prediction} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
