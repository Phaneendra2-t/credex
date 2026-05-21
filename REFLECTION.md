# Reflection

## 1. Hardest bug

The Copilot + Cursor overlap rule initially recommended “keep one Pro-tier assistant” using `Math.min(spend, $10)`, which produced **$0 savings** when the user already paid only $10 for Copilot. The test failed with `expected 0 to be greater than 0`. Hypothesis: the savings formula was wrong, not the overlap detection. I tried logging `currentSpend`, `recommendedSpend`, and `retailMonthly()` in Vitest, then read the rule aloud as a finance person would: if Cursor already covers IDE AI, Copilot’s marginal value is zero, so recommended spend should be **$0**, not $10. Changing `recommendedSpend` to 0 fixed the test and matched user interview feedback (“we forgot we had both”).

## 2. Reversed decision

I initially planned to use **Firebase** because I’d used it before. Mid-week I switched to **Supabase** after realizing share URLs need SQL-friendly JSON queries and Row Level Security for a future public read policy. Firebase would have worked, but Postgres + `jsonb` for `public_payload` made the share page trivially server-rendered without a Cloud Function.

## 3. Week 2

Benchmark mode: “$X AI spend per developer vs companies your size.” That requires anonymized aggregate data from completed audits — week 2 would add opt-in benchmarking, PDF export, and a Credex sales queue webhook for audits >$500/mo.

## 4. How I used AI tools

**Cursor** for scaffolding components and boilerplate API routes. **Claude** for wording in `GTM.md` and FAQ — I rewrote anything that sounded generic. I did **not** trust AI for audit math or pricing numbers; those came from vendor pages in `PRICING_DATA.md`. Once Claude suggested Cursor Business was $32/seat — I caught it against cursor.com ($40) before committing.

## 5. Self-ratings

| Dimension | Score | Reason |
|-----------|-------|--------|
| Discipline | 8 | Daily devlog entries and tests before UI polish. |
| Code quality | 7 | Engine is tested; some API routes use casts after Zod. |
| Design sense | 7 | Results hero is screenshot-ready; landing is functional not award-winning. |
| Problem-solving | 8 | Split PII vs public payload early, avoiding a late refactor. |
| Entrepreneurial thinking | 7 | GTM targets a specific buyer; economics ties lead value to Credex credits. |
