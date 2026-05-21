# Architecture

## System diagram

```mermaid
flowchart TB
  User[User browser]
  Form[Audit form + localStorage]
  API_Audit[/api/audit]
  Engine[Audit engine rules]
  DB[(Supabase)]
  Mem[In-memory fallback]
  Results[Results page]
  Summary[/api/summary]
  Claude[Anthropic API]
  Lead[/api/leads]
  Resend[Resend email]
  Share[/share/id]

  User --> Form
  Form --> API_Audit
  API_Audit --> Engine
  Engine --> DB
  Engine --> Mem
  API_Audit --> Results
  Results --> Summary
  Summary --> Claude
  Summary --> Results
  Results --> Lead
  Lead --> DB
  Lead --> Resend
  DB --> Share
  Mem --> Share
  User --> Share
```

## Data flow

1. User fills team size, use case, and per-tool plan / spend / seats. State persists in `localStorage`.
2. `POST /api/audit` validates input, runs `runAudit()` (pure TypeScript rules), stores `public_payload` (no PII) + full result in Supabase (or memory).
3. Client navigates to `/results/[id]` with result in `sessionStorage`; fetches AI summary from `POST /api/summary` with engine-generated context string.
4. Lead form `POST /api/leads` — honeypot field, IP rate limit, inserts lead, sends Resend confirmation.
5. `/share/[id]` server-renders anonymized payload with Open Graph metadata for viral links.

## Stack choice

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 16 App Router** | SSR for share pages + OG tags; API routes colocated; Vercel deploy in minutes |
| Language | **TypeScript** | Type-safe audit engine + form state |
| Styling | **Tailwind CSS v4** | Fast, mobile-first UI without template kits |
| DB | **Supabase Postgres** | Real backend, free tier, JSON columns for audit blobs |
| Email | **Resend** | Simple transactional API, free tier |
| Tests | **Vitest** | Fast unit tests for audit engine (no browser needed) |

## Abuse protection

**Honeypot** (`website` field, hidden) + **in-memory rate limit** (10 req/min/IP per route). No hCaptcha to reduce friction for finance leads; honeypot catches naive bots; rate limit caps burst abuse. Documented in README.

## 10k audits/day scaling

- Move rate limiting to **Redis / Upstash**
- **Queue** summary generation (Anthropic rate limits)
- **Read replicas** for share page; CDN-cache `/share/[id]` with short TTL
- **Partition** `audits` by month; archive cold rows
- **Edge** static shell + client hydration for form only
