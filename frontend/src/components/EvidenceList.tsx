import { SearchX } from "lucide-react";

export function EvidenceList() {
  return (
    <section
      aria-labelledby="evidence-heading"
      className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="evidence-heading" className="text-base font-semibold text-[#F4F7FB]">
          Independent Evidence
        </h2>
        <span className="rounded-lg border border-[#20364A] bg-[#12263A] px-2.5 py-1 text-xs font-medium text-[#9AABBD]">
          Evidence Unavailable
        </span>
      </div>
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#20364A] bg-[#12263A]/50 p-4 text-sm text-[#9AABBD]">
        <SearchX className="mt-0.5 h-4 w-4 shrink-0 text-[#9AABBD]" aria-hidden="true" />
        <p>Independent source verification is currently unavailable.</p>
      </div>
    </section>
  );
}
