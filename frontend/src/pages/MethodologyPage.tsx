import { useEffect, useState } from "react";
import { getModelMetrics } from "../services/api";
import type { MetricsResponse } from "../types/api";

export function MethodologyPage() {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);

  useEffect(() => {
    getModelMetrics()
      .then(setMetrics)
      .catch(() => setMetrics(null));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-[#F4F7FB] sm:text-3xl">How TRUTHLENS AI Works</h1>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">1. Dataset and provenance</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            The initial classifier is trained using the WELFake research dataset, subject to
            verification of the downloaded file, schema and licence/attribution requirements.
            Dataset labels reflect the source dataset&apos;s annotation scheme (0 = Fake, 1 = Real).
          </p>
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">2. Data cleaning</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            Before splitting, the pipeline audits missing titles/bodies, validates binary labels,
            normalizes whitespace, removes empty records, and deduplicates identical normalized
            articles so duplicate texts cannot leak across training and held-out test partitions.
          </p>
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">3. Text feature extraction</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            Title and article body are combined consistently at training and inference time.
            Features are extracted using scikit-learn&apos;s <code className="text-[#25C7E8]">TfidfVectorizer</code>{" "}
            with word n-grams (1, 2), sublinear TF scaling, and vocabulary bounds—fitted strictly on
            the training split.
          </p>
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">4. Models compared</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            The baseline pipeline uses TF-IDF text features with Logistic Regression and compares
            performance against Multinomial Naive Bayes. The selected model is determined by
            measured held-out performance.
          </p>
          {metrics?.model_comparison && metrics.model_comparison.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs text-[#9AABBD]">
                <thead className="border-b border-[#20364A] text-[#F4F7FB]">
                  <tr>
                    <th className="py-2 pr-4">Model</th>
                    <th className="py-2 pr-4">Accuracy</th>
                    <th className="py-2 pr-4">Macro F1</th>
                    <th className="py-2 pr-4">ROC-AUC</th>
                    <th className="py-2">Train Time</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.model_comparison.map((row) => (
                    <tr key={row.model_name} className="border-b border-[#20364A]/50">
                      <td className="py-2 pr-4 font-mono text-[#F4F7FB]">{row.model_name}</td>
                      <td className="py-2 pr-4">{(row.accuracy * 100).toFixed(2)}%</td>
                      <td className="py-2 pr-4">{(row.macro_f1 * 100).toFixed(2)}%</td>
                      <td className="py-2 pr-4">{row.roc_auc.toFixed(4)}</td>
                      <td className="py-2">{row.train_time_seconds}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">5. Evaluation strategy</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            Models are evaluated on a stratified 20% held-out test split with a fixed random seed
            (42). Predictions with a small probability margin (|P(REAL) - P(FAKE)| &lt; 0.15) are
            flagged as Needs Further Review rather than forcing a confident binary label.
          </p>
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">6. Model limitations</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#9AABBD]">
            <li>Dataset labels may contain errors.</li>
            <li>Training data may not represent current events or all publishers.</li>
            <li>The model may learn stylistic or source-specific patterns.</li>
            <li>A high score on a test split does not guarantee real-world generalization.</li>
            <li>Satire, opinion, mixed-truth articles and breaking news can be difficult to classify.</li>
            <li>Model probability is not the same as factual certainty.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-6">
          <h2 className="text-lg font-semibold text-[#F4F7FB]">7. Reproducibility</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9AABBD]">
            Training is executed offline via{" "}
            <code className="text-[#25C7E8]">python -m app.ml.train</code> with deterministic seeds
            and SHA-256 checksums recorded for both the dataset and saved Joblib artifacts.
          </p>
        </section>
      </div>
    </div>
  );
}
