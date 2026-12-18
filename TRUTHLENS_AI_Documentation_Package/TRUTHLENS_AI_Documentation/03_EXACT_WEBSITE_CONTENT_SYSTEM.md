# Exact Website Content System
## Approved UI copy, labels, messages and disclaimers

All text below is the canonical initial copy. Developers may improve grammar or layout, but must not change the meaning or make stronger factual claims.

---

## 1. Brand

**Product name:** TRUTHLENS AI  
**Descriptor:** AI-Powered News Analysis  
**Tagline:** See Beyond the Headline. Verify Before You Believe.  
**Short description:** Analyze news text with machine learning, understand the model's prediction, and explore independent evidence when available.

## 2. Landing page `/`

### Navigation
- Analyze
- Dashboard
- Methodology
- History
- About
- CTA: Analyze News

### Hero
**Eyebrow:** AI-POWERED NEWS ANALYSIS

**Headline:** Before You Believe It, Put It to the Test.

**Subheadline:** TRUTHLENS AI analyzes news text with a machine-learning model and helps you understand its prediction. Explore independent evidence when available.

**Primary CTA:** Analyze News  
**Secondary CTA:** Explore the Methodology

**Trust note:** A model prediction is a signal for further investigation—not proof that a story is true or false.

### How it works
**Section title:** Three Layers. Clearer Decisions.

1. **Analyze the Text**  
   Submit a headline and article text. Our trained NLP model examines patterns learned from labelled news examples.

2. **Understand the Prediction**  
   Review the predicted class, model probability and an explanation of the model's textual signals.

3. **Check the Evidence**  
   When independent source retrieval is available, review relevant sources. If it is unavailable, we will say so.

### Features
- Machine-learning text classification
- Transparent model evaluation
- Understandable prediction explanations
- Independent evidence links when configured
- Analysis history

### Limitations panel
**Title:** What This Tool Can—and Cannot—Tell You

**Body:** TRUTHLENS AI identifies patterns learned from its training data. It does not independently establish whether an event happened. Reliable verification requires checking original documents, credible reporting, dates, context and multiple independent sources.

### Footer
- TRUTHLENS AI
- AI-powered news analysis
- Methodology
- Responsible Use
- GitHub
- Copyright year must be generated from the current year, not hardcoded to an outdated year.

## 3. Analyze page `/analyze`

**Page title:** Analyze a News Story  
**Description:** Submit a headline and the article text to receive a machine-learning prediction.

Fields:
- Label: News Headline (Optional)
- Placeholder: Enter the headline...
- Label: Article Text
- Placeholder: Paste the full article text here...
- Helper: Include enough context for a meaningful text analysis.
- Counter: `{count} characters`
- Primary button: Analyze News
- Secondary button: Clear

Validation:
- Empty article: Please paste article text before analyzing.
- Too short: This text may be too short for a meaningful analysis. Add more context.
- Too long: This article exceeds the maximum supported length. Shorten the text and try again.
- Network error: We couldn't reach the analysis service. Check your connection and try again.
- Model unavailable: The ML model is currently unavailable. Please try again later.

Consent/notice:
Your submitted text is sent to the TRUTHLENS AI analysis server. Do not submit private, confidential or personally sensitive information.

## 4. Results page `/analysis/:analysisId`

**Page title:** Analysis Results

Prediction labels:
- `REAL`: Model predicts REAL-like.
- `FAKE`: Model predicts FAKE-like.
- `UNCERTAIN`: The model output requires additional review.

Probability label:
**Model-estimated probability**

Helper:
This value reflects the model's estimated class probability. It is not a guarantee of factual accuracy.

Explanation section:
**Title:** Why the Model Made This Prediction  
**Body:** These signals describe patterns used by the classifier. They do not prove that the claims are true or false.

Evidence section:
**Title:** Independent Evidence  
Available state: Sources retrieved for further review.  
Unavailable state: Independent source verification is currently unavailable.  
No results state: No usable independent sources were found for this query.

Article metadata:
- Analyzed at
- Model version
- Analysis ID

Disclaimer:
**Important:** This is an automated model prediction based on patterns in a labelled dataset. It may be wrong, biased or outdated. Verify important claims using reliable, independent sources.

Actions:
- Analyze Another Story
- View Methodology
- Copy Analysis ID

## 5. Dashboard `/dashboard`

**Title:** Analysis Dashboard  
**Description:** Review your analysis activity and inspect the model's offline evaluation.

Cards:
- Total Analyses
- REAL-like Predictions
- FAKE-like Predictions
- Uncertain Results

Empty state:
No analyses yet. Submit a news article to start building your history.

Chart titles:
- Your Prediction Distribution
- Model Evaluation on Held-Out Test Data
- Recent Analyses

Metric labels:
- Accuracy
- Precision
- Recall
- F1-score
- ROC-AUC (only if computed and valid)

Mandatory label:
Offline test-set metrics do not represent guaranteed accuracy on future news articles.

## 6. Methodology `/methodology`

**Title:** How TRUTHLENS AI Works

Sections:
1. Dataset and provenance
2. Data cleaning
3. Text feature extraction
4. Models compared
5. Evaluation strategy
6. Model limitations
7. Reproducibility

Dataset copy:
The initial classifier is trained using the WELFake research dataset, subject to verification of the downloaded file, schema and licence/attribution requirements. Dataset labels reflect the source dataset's annotation scheme.

Model copy:
The baseline pipeline uses TF-IDF text features with Logistic Regression and compares performance against Multinomial Naive Bayes. The selected model is determined by measured held-out performance.

Limitations:
- Dataset labels may contain errors.
- Training data may not represent current events or all publishers.
- The model may learn stylistic or source-specific patterns.
- A high score on a test split does not guarantee real-world generalization.
- Satire, opinion, mixed-truth articles and breaking news can be difficult to classify.
- Model probability is not the same as factual certainty.

## 7. History `/history`

**Title:** Recent Analyses  
**Description:** Review analyses saved in this browser.

Empty state:
Your analysis history is empty. Analyze a story to see it here.

Storage note:
History is stored locally in this browser unless an authenticated storage service is explicitly enabled.

## 8. About `/about`

**Title:** About TRUTHLENS AI

TRUTHLENS AI is a Doomsnight ML Sprint 2026 project addressing Problem Statement 03: AI-Based Fake News Detector. It demonstrates how natural-language processing and machine learning can help users examine news text and decide when further verification is needed.

## 9. Reusable status labels

- Model Ready
- Model Unavailable
- Analysis Complete
- Analysis Failed
- Evidence Available
- Evidence Unavailable
- Needs Further Review
- Offline Evaluation
- Local History

## 10. Forbidden copy

Do not use:
- “100% accurate”
- “Guaranteed fake”
- “Guaranteed real”
- “Fact checked” unless a real fact-checking workflow supports that exact claim
- “Verified by AI”
- “Truth score” for raw classifier probability
- “Trusted source” without a defined and defensible basis
- Any fabricated count of users, articles, detections or sources
