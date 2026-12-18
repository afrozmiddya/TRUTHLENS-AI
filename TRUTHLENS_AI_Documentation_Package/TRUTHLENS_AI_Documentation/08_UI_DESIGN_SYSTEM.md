# UI Design System

## 1. Brand direction

TRUTHLENS AI should look like a credible investigative technology product—not a game HUD or a generic AI template.

Personality:
- Analytical
- Calm
- Precise
- Trustworthy
- Modern

## 2. Visual tokens

Suggested palette:
- App background: `#07111F`
- Elevated surface: `#0D1B2A`
- Secondary surface: `#12263A`
- Primary cyan: `#25C7E8`
- Secondary blue: `#4B83F5`
- Primary text: `#F4F7FB`
- Muted text: `#9AABBD`
- Border: `#20364A`
- Warning: `#E9B44C`
- Error: `#E16A6A`
- Success: `#42B883`

Use semantic status colours sparingly. Never rely on colour alone.

## 3. Typography

- Use a readable modern sans-serif such as Inter.
- Large hero heading, clear body text and restrained metadata.
- Avoid condensed display fonts for paragraphs.
- Keep body line length comfortable.

## 4. Layout

- Max content width: approximately 1200–1280px.
- Consistent spacing scale based on 4px increments.
- Cards with subtle borders.
- Rounded corners approximately 12–18px.
- Responsive grid.
- Avoid excessive glassmorphism and neon glow.

## 5. Components

Required:
- `AppShell`
- `Navbar`
- `Footer`
- `Button`
- `TextArea`
- `Input`
- `Card`
- `StatusBadge`
- `PredictionPanel`
- `ProbabilityPanel`
- `MetricCard`
- `EvidenceCard`
- `EmptyState`
- `ErrorState`
- `LoadingState`
- `Disclaimer`
- `ChartContainer`

## 6. Prediction visual language

- REAL-like: neutral/blue or restrained positive accent.
- FAKE-like: restrained warning accent.
- UNCERTAIN: amber.
- Always show textual label.
- Always show the model disclaimer adjacent to the prediction.

Do not make a prediction look like a definitive certificate or official fact-check.

## 7. Responsive behaviour

Mobile:
- Single-column forms.
- Full-width CTA.
- No horizontal overflow.
- Charts may scroll or simplify.
- Navigation collapses accessibly.

Desktop:
- Optional two-column analysis layout.
- Results and explanation can sit side-by-side.
- Keep article text readable.

## 8. Accessibility

- WCAG-conscious contrast.
- Visible focus ring.
- Keyboard support.
- Label every form field.
- Announce async state changes.
- Respect reduced-motion preferences.
- Meaningful chart summaries for screen readers.
