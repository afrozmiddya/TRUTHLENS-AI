export function ProbabilityPanel({ probability }: { probability: number }) {
  const pct = Math.round(probability * 1000) / 10;

  return (
    <section
      aria-labelledby="probability-heading"
      className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="probability-heading" className="text-sm font-semibold text-[#F4F7FB]">
          Model-estimated probability
        </h2>
        <span className="text-2xl font-bold text-[#25C7E8]">{pct.toFixed(1)}%</span>
      </div>

      <div
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#12263A]"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Model-estimated probability ${pct.toFixed(1)} percent`}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#4B83F5] to-[#25C7E8]"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>

      <p className="mt-3 text-xs text-[#9AABBD]">
        This value reflects the model&apos;s estimated class probability. It is not a guarantee of
        factual accuracy.
      </p>
    </section>
  );
}
