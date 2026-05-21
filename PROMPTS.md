# LLM Prompts

## Production prompt (`src/lib/summary.ts`)

```
You are a finance-savvy AI spend advisor for Credex. Write ONE paragraph (~100 words) summarizing this team's AI tool audit. Be specific with dollar amounts. Tone: direct, helpful, no hype. Do not invent tools not in the data.

Audit data:
{context from audit engine}
```

### Why written this way

- **Single paragraph / ~100 words** matches the spec and fits email + results UI without scroll.
- **Finance-savvy** steers away from “switch to X vendor” vibes; the audit engine already encodes recommendations.
- **Inject only engine context** prevents the model from hallucinating tools the user didn’t select.
- **Dollar amounts** make the summary feel personalized and auditable.

### What didn’t work

- Asking the model to *recompute* savings: numbers drifted from the deterministic engine (unacceptable for finance review).
- Long system prompts with full pricing tables: wasted tokens and occasionally contradicted `PRICING_DATA.md`.
- Markdown bullet output: broke the hero layout; plain prose only.

## Fallback template (`buildFallbackSummary`)

Three branches: optimal (<$100 savings), moderate, high (≥$500/mo). No LLM call — used when `ANTHROPIC_API_KEY` is missing or the API returns non-2xx.

## Model

`claude-sonnet-4-20250514` via Messages API, `max_tokens: 200`.
