# Dataset Audit & Provenance — WELFake

## Provenance
- **Dataset:** WELFake dataset for fake news detection in text data
- **Source URL:** https://zenodo.org/records/4561253
- **License:** `cc-by-4.0`
- **File:** `WELFake_Dataset.csv` (245,086,152 bytes)
- **SHA-256:** `665331424230fc452e9482c3547a6a199a2c29745ade8d236950d1d105223773`
- **Label Mapping:** `0 = FAKE`, `1 = REAL`

## Audit Summary (`backend/artifacts/dataset_audit.json`)
- **Total raw rows:** 72,134
- **Missing titles:** 558
- **Missing body texts:** 39
- **Missing labels:** 0
- **Invalid labels:** 0
- **Empty or too-short combined texts (<10 chars):** 2
- **Exact duplicates (title, text, label):** 8,456
- **Normalized combined-text duplicates removed:** 8,462
- **Total rows removed:** 8,464
- **Clean dataset rows:** 63,670
  - `FAKE (0)`: 34,789
  - `REAL (1)`: 28,881

## Data Leakage Prevention
- Deduplication on lowercased normalized `combined_text` was performed **before** the 80/20 stratified train/test split (`random_state=42`).
- `TfidfVectorizer` was fitted strictly on the training split (`50,936` rows) and only `.transform()` was called on the held-out test split (`12,734` rows).
- No ID or label columns were included as features.
- Note: WELFake CSV contains only `title`, `text`, and `label` (plus unnamed index); no publisher or timestamp column is available for source-aware or time-aware splitting.
