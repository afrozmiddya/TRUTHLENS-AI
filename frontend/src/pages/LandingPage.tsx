import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileSearch, Layers, ShieldAlert } from "lucide-react";

const LAYERS = [
  {
    step: "1",
    title: "Analyze the Text",
    body: "Submit a headline and article text. Our trained NLP model examines patterns learned from labelled news examples.",
  },
  {
    step: "2",
    title: "Understand the Prediction",
    body: "Review the predicted class, model probability and an explanation of the model's textual signals.",
  },
  {
    step: "3",
    title: "Check the Evidence",
    body: "When independent source retrieval is available, review relevant sources. If it is unavailable, we will say so.",
  },
];

const FEATURES = [
  "Machine-learning text classification",
  "Transparent model evaluation",
  "Understandable prediction explanations",
  "Independent evidence links when configured",
  "Analysis history",
];

export function LandingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero */}
      <section className="rounded-3xl border border-[#20364A] bg-gradient-to-b from-[#0D1B2A] to-[#07111F] p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#25C7E8]">
          AI-POWERED NEWS ANALYSIS
        </p>
        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-[#F4F7FB] sm:text-5xl">
          Before You Believe It, Put It to the Test.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#9AABBD] sm:text-lg">
          TRUTHLENS AI analyzes news text with a machine-learning model and helps you understand its
          prediction. Explore independent evidence when available.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25C7E8] px-6 py-3 text-sm font-semibold text-[#07111F] transition hover:bg-[#49d3ef]"
          >
            <span>Analyze News</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/methodology"
            className="inline-flex items-center gap-2 rounded-xl border border-[#20364A] bg-[#0D1B2A] px-6 py-3 text-sm font-semibold text-[#F4F7FB] transition hover:border-[#25C7E8]"
          >
            Explore the Methodology
          </Link>
        </div>

        <p className="mt-6 text-xs text-[#9AABBD]">
          A model prediction is a signal for further investigation—not proof that a story is true or
          false.
        </p>
      </section>

      {/* How it works */}
      <section className="mt-16" aria-labelledby="how-it-works-heading">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#25C7E8]">
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Workflow</span>
        </div>
        <h2 id="how-it-works-heading" className="mt-2 text-2xl font-bold text-[#F4F7FB]">
          Three Layers. Clearer Decisions.
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {LAYERS.map((layer) => (
            <div
              key={layer.step}
              className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#25C7E8]/40 bg-[#12263A] text-sm font-bold text-[#25C7E8]">
                {layer.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#F4F7FB]">{layer.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">{layer.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features & Limitations */}
      <section className="mt-16 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#25C7E8]">
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>Core Capabilities</span>
          </div>
          <ul className="mt-5 space-y-3">
            {FEATURES.map((feat) => (
              <li key={feat} className="flex items-center gap-3 text-sm text-[#F4F7FB]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#42B883]" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#E9B44C]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>Responsible Use</span>
          </div>
          <h3 className="mt-3 text-lg font-semibold text-[#F4F7FB]">
            What This Tool Can—and Cannot—Tell You
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#9AABBD]">
            TRUTHLENS AI identifies patterns learned from its training data. It does not
            independently establish whether an event happened. Reliable verification requires
            checking original documents, credible reporting, dates, context and multiple independent
            sources.
          </p>
        </div>
      </section>
    </div>
  );
}
