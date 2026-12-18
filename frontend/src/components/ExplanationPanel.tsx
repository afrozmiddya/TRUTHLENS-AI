import type { ExplanationItem } from "../types/api";

export function ExplanationPanel({
  items,
  notice,
}: {
  items?: ExplanationItem[];
  notice?: string;
}) {
  return (
    <section
      aria-labelledby="explanation-heading"
      className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6"
    >
      <h2 id="explanation-heading" className="text-base font-semibold text-[#F4F7FB]">
        Why the Model Made This Prediction
      </h2>
      <p className="mt-1.5 text-sm text-[#9AABBD]">
        {notice ||
          "These signals describe patterns used by the classifier. They do not prove that the claims are true or false."}
      </p>

      {items && items.length > 0 ? (
        <div className="mt-4 space-y-2.5">
          {items.map((item, idx) => {
            const towardPredicted =
              item.direction === "toward_predicted_class" || item.direction === "toward_real";
            return (
              <div
                key={`${item.term}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#20364A] bg-[#12263A]/60 px-3.5 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs text-[#25C7E8]">{item.term}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-[#9AABBD]">
                    {towardPredicted ? "Supports predicted class" : "Counter-signal"}
                  </span>
                  <span className="font-mono font-semibold text-[#F4F7FB]">
                    {item.contribution.toFixed(4)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-sm text-[#9AABBD]">
          No significant model vocabulary terms were matched in the submitted text.
        </p>
      )}
    </section>
  );
}
