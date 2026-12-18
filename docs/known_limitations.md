# Known Limitations

1. **Dataset Bias & Time Horizon:** The classifier is trained on the WELFake dataset and reflects historical patterns and annotation schemes from that corpus. It may not generalize to breaking news, emerging topics, or publishers outside the training distribution.
2. **No Source/Time Metadata in WELFake:** WELFake does not include publisher or publication-date columns, so evaluation uses a deduplicated stratified 80/20 random split rather than a source-aware or temporal split.
3. **Stylistic Shortcuts:** TF-IDF n-gram models can learn stylistic or wire-service cues (e.g., datelines) rather than factual truth.
4. **Probabilities Are Not Truth Scores:** `predict_proba` outputs reflect model-estimated class probabilities under the training distribution, not factual certainty.
5. **Independent Evidence Unavailable by Default:** Without a configured external search provider, TRUTHLENS AI explicitly reports that independent source verification is unavailable rather than fabricating citations.
