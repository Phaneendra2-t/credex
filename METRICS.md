# Metrics

## North Star

**Completed audits with email captured** — a lead-gen tool’s value is qualified contacts tied to real savings context, not repeat visits. One successful audit produces a shareable artifact, a savings number finance can discuss, and optional Credex pipeline entry.

## Input metrics

1. **Audit start → complete rate** — form friction and tool-enable drop-off.
2. **Share link copy rate** — `share/[id]` visits / completed audits; viral loop health.
3. **High-tier audit %** — audits with ≥$500/mo savings; drives Credex consult ROI.

## Instrument first

- `audit_started`, `audit_completed` with `team_size`, `use_case`, `tool_count`
- `recommendation_shown` per tool with `monthly_savings`
- `email_captured`, `share_copied`
- `summary_source` = `ai` | `fallback`

Use PostHog or Plausible on the deployed URL; server-side log consult CTAs for high-tier.

## Pivot trigger

If after **200 completed audits**: email capture < **25%** OR high-tier < **10%**, the product is entertainment not pipeline — pivot to benchmark content or embed widget for finance blogs. If email capture > **40%** but consult booking < **5%** of high-tier, fix Credex handoff copy not the audit engine.
