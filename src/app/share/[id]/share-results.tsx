import Link from "next/link";
import type { PublicAuditPayload } from "@/lib/types";
import { TOOL_LABELS } from "@/lib/pricing";

export function ShareResults({
  payload,
  auditId,
}: {
  payload: PublicAuditPayload;
  auditId: string;
}) {
  const isOptimal = payload.tier === "optimal" || payload.totalMonthlySavings < 100;

  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-3xl px-4">
        <p className="text-center text-xs uppercase tracking-widest text-emerald-500">
          Credex AI Audit · Shared report
        </p>

        <section className="mt-6 text-center rounded-3xl bg-gradient-to-br from-emerald-600/20 to-slate-900 border border-emerald-500/30 p-10">
          {isOptimal ? (
            <>
              <h1 className="text-3xl font-bold text-white">Well-optimized stack</h1>
              <p className="mt-2 text-slate-400">Under $100/mo in avoidable spend</p>
            </>
          ) : (
            <>
              <h1 className="text-5xl font-bold text-white tabular-nums">
                ${payload.totalMonthlySavings.toLocaleString()}
                <span className="text-xl text-slate-400 font-normal">/mo</span>
              </h1>
              <p className="mt-2 text-emerald-300 text-lg">
                ${payload.totalAnnualSavings.toLocaleString()}/year
              </p>
            </>
          )}
          <p className="mt-4 text-sm text-slate-500">
            {payload.teamSize} people · {payload.useCase}
          </p>
        </section>

        <section className="mt-10 space-y-4">
          {payload.recommendations.map((r) => (
            <article
              key={r.toolId}
              className="rounded-xl border border-slate-700 bg-slate-900/60 p-5"
            >
              <h3 className="font-semibold text-white">
                {TOOL_LABELS[r.toolId] ?? r.toolName}
              </h3>
              {r.monthlySavings > 0 && (
                <p className="text-emerald-400 text-sm mt-1">
                  Save ${r.monthlySavings}/mo — {r.action}
                </p>
              )}
              <p className="text-slate-400 text-sm mt-2">{r.reason}</p>
            </article>
          ))}
        </section>

        {payload.totalMonthlySavings >= 500 && (
          <section className="mt-10 rounded-2xl border border-amber-400/40 bg-amber-950/20 p-6 text-center">
            <p className="text-amber-200 font-medium">
              High-savings stacks qualify for Credex vendor credits
            </p>
          </section>
        )}

        <div className="mt-12 text-center">
          <Link
            href="/"
            className="inline-block rounded-xl bg-emerald-500 px-8 py-4 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Audit your stack free
          </Link>
          <p className="mt-2 text-xs text-slate-600">Report ID: {auditId}</p>
        </div>
      </div>
    </main>
  );
}
