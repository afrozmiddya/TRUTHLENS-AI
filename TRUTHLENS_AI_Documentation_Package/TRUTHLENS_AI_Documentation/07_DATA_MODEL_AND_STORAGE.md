# Data Model and Storage Specification

## 1. MVP storage decision

Prefer no database for the first working MVP:
- Model artifacts are files.
- Evaluation metrics are JSON.
- Recent user history is stored in browser local storage.
- No account system is required.

This reduces setup risk and avoids collecting article text unnecessarily.

## 2. Browser history record

```json
{
  "analysisId": "uuid",
  "createdAt": "ISO-8601 timestamp",
  "title": "Optional headline",
  "textPreview": "Short preview only",
  "prediction": "REAL",
  "modelProbability": 0.73,
  "modelVersion": "1.0.0"
}
```

Store a preview rather than the full submitted article by default. Clearly explain that history is browser-local and can be cleared by the user.

## 3. Optional Supabase schema

Only implement if the MVP is stable and credentials are available.

### `analyses`
- `id` UUID primary key
- `user_id` UUID nullable, references auth user
- `created_at` timestamptz
- `title` text nullable
- `text_preview` text nullable
- `prediction` text check REAL/FAKE/UNCERTAIN
- `model_probability` double precision nullable
- `model_version` text
- `evidence_status` text nullable

Do not store full article text unless necessary, disclosed and consented to.

### Security
- Enable Row Level Security.
- Users can only read their own records.
- Do not expose service-role keys to the browser.
- Use backend service credentials only on the server.
- Define retention and deletion behaviour.
- Never store API secrets in database rows.

## 4. Model artifact storage

Model artifacts should not be stored in a relational table. Store as versioned files or a controlled artifact store. Verify checksums on load/download.

## 5. Data retention

Default:
- Browser history remains on the user's device until cleared.
- Server logs exclude article body.
- No persistent article content by default.
- Document any optional analytics or storage before enabling it.
