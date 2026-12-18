import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { clearHistory, getHistory } from "../services/history";
import type { HistoryRecord } from "../types/api";
import { EmptyState } from "../components/States";
import { StatusBadge } from "../components/StatusBadge";

export function HistoryPage() {
  const [records, setRecords] = useState<HistoryRecord[]>(() => getHistory());

  function handleClear() {
    clearHistory();
    setRecords([]);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F7FB] sm:text-3xl">Recent Analyses</h1>
          <p className="mt-2 text-sm text-[#9AABBD]">Review analyses saved in this browser.</p>
        </div>
        {records.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-2 rounded-xl border border-[#20364A] bg-[#0D1B2A] px-4 py-2 text-sm font-medium text-[#E16A6A] hover:border-[#E16A6A]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      <p className="mt-4 text-xs text-[#9AABBD]">
        History is stored locally in this browser unless an authenticated storage service is
        explicitly enabled.
      </p>

      <div className="mt-6">
        {records.length === 0 ? (
          <EmptyState message="Your analysis history is empty. Analyze a story to see it here." />
        ) : (
          <div className="space-y-3">
            {records.map((item) => (
              <Link
                key={item.analysisId}
                to={`/analysis/${item.analysisId}`}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-5 transition hover:border-[#25C7E8] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#F4F7FB]">
                    {item.title || item.textPreview}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#9AABBD]">{item.textPreview}</p>
                  <p className="mt-1.5 text-xs text-[#9AABBD]">
                    {new Date(item.createdAt).toLocaleString()} &middot; Model-estimated
                    probability: {(item.modelProbability * 100).toFixed(1)}%
                  </p>
                </div>
                <StatusBadge prediction={item.prediction} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
