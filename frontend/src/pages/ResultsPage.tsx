import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { getHistoryItem } from "../services/history";
import type { HistoryRecord } from "../types/api";
import { PredictionPanel } from "../components/PredictionPanel";
import { ProbabilityPanel } from "../components/ProbabilityPanel";
import { ExplanationPanel } from "../components/ExplanationPanel";
import { EvidenceList } from "../components/EvidenceList";
import { Disclaimer } from "../components/Disclaimer";
import { EmptyState } from "../components/States";

export function ResultsPage() {
  const { analysisId } = useParams<{ analysisId: string }>();
  const location = useLocation();
  const stateRecord = (location.state as { record?: HistoryRecord } | null)?.record;
  const record = stateRecord || (analysisId ? getHistoryItem(analysisId) : undefined);
  const [copied, setCopied] = useState(false);

  if (!record) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState message="We could not find this analysis in your local browser history." />
        <div className="mt-6 text-center">
          <Link
            to="/analyze"
            className="inline-flex rounded-xl bg-[#25C7E8] px-5 py-2.5 text-sm font-semibold text-[#07111F]"
          >
            Analyze Another Story
          </Link>
        </div>
      </div>
    );
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(record!.analysisId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#F4F7FB] sm:text-3xl">Analysis Results</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/analyze"
            className="rounded-xl bg-[#25C7E8] px-4 py-2 text-sm font-semibold text-[#07111F] hover:bg-[#49d3ef]"
          >
            Analyze Another Story
          </Link>
          <Link
            to="/methodology"
            className="rounded-xl border border-[#20364A] bg-[#0D1B2A] px-4 py-2 text-sm font-medium text-[#F4F7FB] hover:border-[#25C7E8]"
          >
            View Methodology
          </Link>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        <Disclaimer text={record.disclaimer} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PredictionPanel
              prediction={record.prediction}
              title={record.title}
              textPreview={record.textPreview}
            />
          </div>
          <div>
            <ProbabilityPanel probability={record.modelProbability} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ExplanationPanel items={record.explanationItems} notice={record.explanationNotice} />
          <EvidenceList />
        </div>

        <section
          aria-label="Analysis metadata"
          className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-5 text-xs text-[#9AABBD]"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <span className="block uppercase tracking-wider text-[#9AABBD]/80">Analyzed at</span>
              <span className="mt-1 block font-medium text-[#F4F7FB]">
                {new Date(record.createdAt).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block uppercase tracking-wider text-[#9AABBD]/80">Model version</span>
              <span className="mt-1 block font-medium text-[#F4F7FB]">
                {record.modelName} ({record.modelVersion})
              </span>
            </div>
            <div>
              <span className="block uppercase tracking-wider text-[#9AABBD]/80">Analysis ID</span>
              <div className="mt-1 flex items-center gap-2">
                <span className="truncate font-mono text-[#F4F7FB]">{record.analysisId}</span>
                <button
                  type="button"
                  onClick={copyId}
                  className="inline-flex items-center gap-1 rounded-md border border-[#20364A] bg-[#12263A] px-2 py-0.5 text-[11px] text-[#F4F7FB] hover:border-[#25C7E8]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#42B883]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Analysis ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
