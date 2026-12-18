import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { explainPrediction, predictNews, ApiClientError } from "../services/api";
import { makeTextPreview, saveHistoryItem } from "../services/history";
import { ErrorState, LoadingState } from "../components/States";

const MIN_LENGTH = 30;
const MAX_LENGTH = 50000;

export function AnalyzePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<{ title: string; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const trimmed = text.trim();
  const charCount = text.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);
    setApiError(null);

    if (!trimmed) {
      setValidationError("Please paste article text before analyzing.");
      return;
    }
    if (trimmed.length < MIN_LENGTH) {
      setValidationError("This text may be too short for a meaningful analysis. Add more context.");
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setValidationError(
        "This article exceeds the maximum supported length. Shorten the text and try again."
      );
      return;
    }

    setIsLoading(true);
    try {
      const prediction = await predictNews({
        title: title.trim() || undefined,
        text: trimmed,
      });

      let explanationItems;
      let explanationNotice;
      try {
        const exp = await explainPrediction({
          analysis_id: prediction.analysis_id,
          title: title.trim() || undefined,
          text: trimmed,
        });
        explanationItems = exp.items;
        explanationNotice = exp.notice;
      } catch {
        // Explanation is supplementary; do not fail prediction flow
      }

      const record = {
        analysisId: prediction.analysis_id,
        createdAt: prediction.created_at,
        title: title.trim() || undefined,
        textPreview: makeTextPreview(trimmed),
        prediction: prediction.prediction,
        modelProbability: prediction.model_probability,
        confidenceBand: prediction.confidence_band,
        modelName: prediction.model_name,
        modelVersion: prediction.model_version,
        disclaimer: prediction.disclaimer,
        explanationItems,
        explanationNotice,
      };

      saveHistoryItem(record);
      navigate(`/analysis/${prediction.analysis_id}`, { state: { record } });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setApiError({
          title: err.status === 503 ? "Model Unavailable" : "Analysis Failed",
          message: err.message,
        });
      } else {
        setApiError({
          title: "Analysis Failed",
          message: "We couldn't reach the analysis service. Check your connection and try again.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleClear() {
    setTitle("");
    setText("");
    setValidationError(null);
    setApiError(null);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-[#F4F7FB] sm:text-3xl">Analyze a News Story</h1>
      <p className="mt-2 text-sm text-[#9AABBD]">
        Submit a headline and the article text to receive a machine-learning prediction.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-6 rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6 sm:p-8"
        noValidate
      >
        <div>
          <label htmlFor="headline-input" className="block text-sm font-medium text-[#F4F7FB]">
            News Headline (Optional)
          </label>
          <input
            id="headline-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={500}
            placeholder="Enter the headline..."
            className="mt-2 w-full rounded-xl border border-[#20364A] bg-[#07111F] px-4 py-3 text-sm text-[#F4F7FB] placeholder-[#9AABBD]/60 focus:border-[#25C7E8] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="article-input" className="block text-sm font-medium text-[#F4F7FB]">
            Article Text
          </label>
          <textarea
            id="article-input"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the full article text here..."
            className="mt-2 w-full rounded-xl border border-[#20364A] bg-[#07111F] px-4 py-3 text-sm leading-relaxed text-[#F4F7FB] placeholder-[#9AABBD]/60 focus:border-[#25C7E8] focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9AABBD]">
            <span>Include enough context for a meaningful text analysis.</span>
            <span>
              {charCount} characters &middot; {wordCount} words
            </span>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-xl border border-[#E9B44C]/40 bg-[#E9B44C]/10 px-4 py-3 text-sm text-[#E9B44C]"
          >
            {validationError}
          </div>
        )}

        {apiError && <ErrorState title={apiError.title} message={apiError.message} />}

        {isLoading && <LoadingState />}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-[#25C7E8] px-6 py-3 text-sm font-semibold text-[#07111F] transition hover:bg-[#49d3ef] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? "Analyzing..." : "Analyze News"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading}
            className="w-full rounded-xl border border-[#20364A] bg-[#12263A] px-6 py-3 text-sm font-medium text-[#F4F7FB] transition hover:border-[#25C7E8] disabled:opacity-60 sm:w-auto"
          >
            Clear
          </button>
        </div>

        <p className="border-t border-[#20364A] pt-4 text-xs text-[#9AABBD]">
          Your submitted text is sent to the TRUTHLENS AI analysis server. Do not submit private,
          confidential or personally sensitive information.
        </p>
      </form>
    </div>
  );
}
