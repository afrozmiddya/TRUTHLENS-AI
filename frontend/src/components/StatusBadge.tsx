import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { PredictionLabel } from "../types/api";

export function getPredictionText(prediction: PredictionLabel): string {
  if (prediction === "REAL") return "Model predicts REAL-like";
  if (prediction === "FAKE") return "Model predicts FAKE-like";
  return "The model output requires additional review";
}

export function StatusBadge({ prediction }: { prediction: PredictionLabel }) {
  if (prediction === "REAL") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-[#42B883]/40 bg-[#42B883]/10 px-3.5 py-1 text-sm font-semibold text-[#42B883]">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        <span>Model predicts REAL-like</span>
      </span>
    );
  }
  if (prediction === "FAKE") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-[#E16A6A]/40 bg-[#E16A6A]/10 px-3.5 py-1 text-sm font-semibold text-[#E16A6A]">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <span>Model predicts FAKE-like</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[#E9B44C]/40 bg-[#E9B44C]/10 px-3.5 py-1 text-sm font-semibold text-[#E9B44C]">
      <HelpCircle className="h-4 w-4" aria-hidden="true" />
      <span>Needs Further Review</span>
    </span>
  );
}
