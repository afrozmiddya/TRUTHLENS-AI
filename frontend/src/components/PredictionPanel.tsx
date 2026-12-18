import type { PredictionLabel } from "../types/api";
import { StatusBadge } from "./StatusBadge";

export function PredictionPanel({
  prediction,
  title,
  textPreview,
}: {
  prediction: PredictionLabel;
  title?: string;
  textPreview?: string;
}) {
  return (
    <section
      aria-labelledby="prediction-heading"
      className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p id="prediction-heading" className="text-xs font-semibold uppercase tracking-wider text-[#9AABBD]">
            Model Prediction
          </p>
          <div className="mt-2">
            <StatusBadge prediction={prediction} />
          </div>
        </div>
        <span className="rounded-lg border border-[#20364A] bg-[#12263A] px-2.5 py-1 text-xs font-medium text-[#9AABBD]">
          Analysis Complete
        </span>
      </div>

      {title && <h2 className="mt-5 text-lg font-semibold text-[#F4F7FB]">{title}</h2>}
      {textPreview && <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">{textPreview}</p>}
    </section>
  );
}
