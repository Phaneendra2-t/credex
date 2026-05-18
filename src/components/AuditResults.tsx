"use client";

import { useEffect, useState } from "react";
import type { AuditResult } from "@/lib/types";
import { LeadCapture } from "./LeadCapture";

interface Props {
  result: AuditResult;
  shareUrl: string;
}

export function AuditResults({ result, shareUrl }: Props) {
  const [summary, setSummary] = useState<string | null>(null);
  const [summarySource, setSummarySource] = useState<"ai" | "fallback" | null>(null);

  useEffect(() => {
    const enabledCount = result.recommendations.length;
    fetch("/api/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        context: result.summaryContext,
        monthlySavings: result.totalMonthlySavings,
        annualSavings: result.totalAnnualSavings,
        tier: result.tier,
        toolCount: enabledCount,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        setSummary(d.summary);
        setSummarySource(d.source);
      })
      .catch(() => {
        setSummary(null);
      });
  }, [result]);

  const isHigh = result.tier === "high";
  const isOptimal = result.tier === "optimal" || result.totalMonthlySavings < 100;

  return (
    <div className="space-y-10">
      <section className="text-center rounded-3xl bg-gradient-to-br from-emerald-600/20 to-slate-900 border border-emerald-500/30 p-10">
        {isOptimal ? (
          <>
            <p className="text-emerald-400 font-medium uppercase tracking-wider text-sm">
              You&apos;re spending well
            </p>
            <h1 className="mt-2 text-4xl font-bold text-white sm:text-5xl">$0/mo</h1>
            <p className="mt-2 text-slate-400">obvious savings found — your plans fit your team</p>
          </>
        ) : (
          <>
            <p className="text-emerald-400 font-medium uppercase tracking-wider text-sm">
              Estimated savings
            </p>
            <h1 className="mt-2 text-5xl sm:text-6xl font-bold text-white tabular-nums">
              ${result.totalMonthlySavings.toLocaleString()}
              <span className="text-2xl text-slate-400 font-normal">/mo</span>
            </h1>
            <p className="mt-3 text-xl text-emerald-300">
              ${result.totalAnnualSavings.toLocaleString()}/year
            </p>
          </>
        )}
      </section>

      {summary && (
        <section className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6">
          <h2 className="text-sm font-medium text-slate-400 mb-2">
            Personalized summary {summarySource === "fallback" && "(template)"}
          </h2>
          <p className="text-slate-200 leading-relaxed">{summary}</p>
        </section>
      )}

      {isHigh && (
        <section className="rounded-2xl border-2 border-amber-400/50 bg-amber-950/30 p-8 text-center">
          <h2 className="text-2xl font-bold text-amber-200">Unlock more with Credex</h2>
          <p className="mt-2 text-amber-100/80 max-w-xl mx-auto">
            You&apos;re leaving ${result.totalMonthlySavings.toLocaleString()}+/mo on the table.
            Credex negotiates vendor credits and committed-use rates beyond self-serve downgrades.
          </p>
          <a
            href="#lead"
            className="mt-4 inline-block rounded-lg bg-amber-400 px-6 py-3 font-semibold text-slate-950 hover:bg-amber-300"
          >
            Talk to Credex
          </a>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Per-tool breakdown</h2>
        {result.recommendations.map((r) => (
          <article
            key={r.toolId}
            className="rounded-xl border border-slate-700 bg-slate-900/60 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="font-semibold text-white text-lg">{r.toolName}</h3>
              {r.monthlySavings > 0 ? (
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-medium text-emerald-300">
                  Save ${r.monthlySavings}/mo
                </span>
              ) : (
                <span className="rounded-full bg-slate-700 px-3 py-1 text-sm text-slate-400">
                  Optimal
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-400">
              ${r.currentSpend}/mo → ${r.recommendedSpend}/mo recommended
            </p>
            <p className="mt-2 font-medium text-emerald-400">{r.action}</p>
            <p className="mt-1 text-slate-300 text-sm">{r.reason}</p>
          </article>
        ))}
      </section>

      <section className="flex flex-wrap gap-3 justify-center">
        <input
          readOnly
          value={shareUrl}
          className="flex-1 min-w-[200px] rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-300"
        />
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(shareUrl)}
          className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-white hover:bg-slate-800"
        >
          Copy share link
        </button>
      </section>

      <LeadCapture
        auditId={result.id}
        monthlySavings={result.totalMonthlySavings}
        isOptimal={isOptimal}
      />
    </div>
  );
}
