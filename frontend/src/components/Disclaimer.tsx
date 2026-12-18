import { Info } from "lucide-react";

export function Disclaimer({ text }: { text?: string }) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-[#20364A] bg-[#12263A]/60 p-4 text-sm text-[#9AABBD]"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#25C7E8]" aria-hidden="true" />
      <p>
        <strong className="text-[#F4F7FB]">Important:</strong>{" "}
        {text ||
          "This is an automated model prediction based on patterns in a labelled dataset. It may be wrong, biased or outdated. Verify important claims using reliable, independent sources."}
      </p>
    </div>
  );
}
