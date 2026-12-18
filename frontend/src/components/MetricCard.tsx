export function MetricCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-[#9AABBD]">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#F4F7FB]">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-[#9AABBD]">{sublabel}</p>}
    </div>
  );
}
