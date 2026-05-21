# Credex AI Stack Audit

Free audit for engineering teams overpaying on Cursor, Copilot, Claude, ChatGPT, Gemini, and API spend — with defensible, cited retail pricing math and shareable savings reports.

**Live URL:** Deploy to Vercel and set `NEXT_PUBLIC_APP_URL` — see [Deploy](#deploy).

## Screenshots

Add 3+ screenshots to `/public/screenshots/` or link a Loom/YouTube walkthrough here before submission.

## Quick start

```bash
git clone <your-repo>
cd credex-audit
npm install
cp .env.example .env.local
# Fill Supabase, Anthropic, Resend keys (optional for local audit math)
npm run dev
```

Open http://localhost:3000

### Supabase

1. Create a project at https://supabase.com
2. Run `supabase/schema.sql` in the SQL editor
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

Without Supabase, audits persist in memory (share links work until server restart).

### Tests & CI

```bash
npm test
npm run lint
npm run build
```

## Deploy

1. Push to GitHub
2. Import in Vercel, root directory `credex-audit`
3. Add env vars from `.env.example`
4. Set `NEXT_PUBLIC_APP_URL` to your production URL

## Abuse protection

**Honeypot field** (`website`, hidden) — bots fill it, we return 200 without storing. **Rate limit** — 10 requests/minute/IP per API route in memory. Chosen over hCaptcha to keep finance-lead friction low; sufficient for MVP abuse patterns.

## Decisions

1. **Rules engine over LLM for audits** — Finance reviewers need reproducible math; AI only writes the summary paragraph.
2. **localStorage + sessionStorage** — Form survives reload; results stay client-side until email capture pushes to DB.
3. **Supabase over Firebase** — JSON `public_payload` + SQL for share pages and future benchmarks.
4. **Windsurf as 8th tool** — Picked over v0 because overlap with Cursor/Copilot is a common real spend pattern.
5. **In-memory fallback** — Local dev and demos work without cloud keys; production should use Supabase.

## Required docs

See repo root: `ARCHITECTURE.md`, `DEVLOG.md`, `PRICING_DATA.md`, `PROMPTS.md`, `TESTS.md`, `GTM.md`, `ECONOMICS.md`, `USER_INTERVIEWS.md`, `LANDING_COPY.md`, `METRICS.md`, `REFLECTION.md`.

**Before submit:** Complete `USER_INTERVIEWS.md` with three real conversations.
