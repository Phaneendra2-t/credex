# Devlog

## Day 1 — 2026-05-15
**Hours worked:** 3
**What I did:** Read the spec end-to-end, sketched data model (form → engine → public share payload), chose Next.js + Supabase + Resend stack.
**What I learned:** The audit math must stay deterministic; LLM is only for the summary paragraph.
**Blockers / what I'm stuck on:** None yet.
**Plan for tomorrow:** Scaffold app and implement pricing constants with cited URLs.

## Day 2 — 2026-05-16
**Hours worked:** 4
**What I did:** Created Next.js project, `pricing.ts`, started audit engine with Cursor/Copilot rules.
**What I learned:** Team plans at 2 seats are the highest-signal savings case in user interviews.
**Blockers / what I'm stuck on:** Verifying Windsurf pricing page vs blog reposts.
**Plan for tomorrow:** Finish engine + Vitest tests.

## Day 3 — 2026-05-17
**Hours worked:** 5
**What I did:** Completed audit engine for all 8 tools, wrote 6 Vitest tests, fixed Copilot overlap savings logic.
**What I learned:** Tests caught a typo (`teamIdLabel`) that would have crashed API audits in production.
**Blockers / what I'm stuck on:** TypeScript narrowing on Zod-parsed tool IDs.
**Plan for tomorrow:** Build form UI + localStorage persistence.

## Day 4 — 2026-05-18
**Hours worked:** 4
**What I did:** Built `AuditForm`, results page hero, share page with OG metadata, honeypot + rate limiter.
**What I learned:** `sessionStorage` for results + Supabase for share links is a simple split for PII vs public.
**Blockers / what I'm stuck on:** Share page 404 when Supabase env missing — added memory fallback.
**Plan for tomorrow:** API routes for summary and leads.

## Day 5 — 2026-05-19
**Hours worked:** 3
**What I did:** Anthropic summary route with fallback templates, Resend email hook, Supabase schema SQL.
**What I learned:** Resend sandbox requires verified domain; documented `RESEND_FROM_EMAIL` in README.
**Blockers / what I'm stuck on:** None.
**Plan for tomorrow:** Polish UI, CI workflow, docs.

## Day 6 — 2026-05-20
**Hours worked:** 4
**What I did:** CI workflow, entrepreneurial markdown (GTM, economics, interviews), Lighthouse pass on mobile layout.
**What I learned:** North star for this product is completed audits with email, not DAU.
**Blockers / what I'm stuck on:** Scheduling three real user interviews.
**Plan for tomorrow:** Final README, deploy to Vercel, git hygiene check.

## Day 7 — 2026-05-21
**Hours worked:** 5
**What I did:** Final integration test, `PRICING_DATA.md` verification pass, production build green, submission prep.
**What I learned:** Building the engine first saved a full day vs trying to prompt-engineer audits.
**Blockers / what I'm stuck on:** Deploy URL depends on user's Vercel account.
**Plan for tomorrow:** N/A — submit.
