export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-[#F4F7FB] sm:text-3xl">About TRUTHLENS AI</h1>
      <p className="mt-2 text-sm text-[#25C7E8]">See Beyond the Headline. Verify Before You Believe.</p>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">Competition Context</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            TRUTHLENS AI is a Doomsnight ML Sprint 2026 project addressing Problem Statement 03:
            AI-Based Fake News Detector. It demonstrates how natural-language processing and
            machine learning can help users examine news text and decide when further verification
            is needed.
          </p>
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">Responsible AI Positioning</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            TRUTHLENS AI separates machine-learning classification, model probability, feature-based
            explanation, and independent evidence. A classifier trained on historical news text can
            highlight statistical patterns, but it cannot independently verify real-world events or
            replace human critical thinking and primary-source journalism.
          </p>
        </section>
      </div>
    </div>
  );
}
