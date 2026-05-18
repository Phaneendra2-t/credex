"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PLAN_OPTIONS, TOOL_LABELS } from "@/lib/pricing";
import { DEFAULT_FORM, loadForm, saveForm } from "@/lib/storage";
import type { AuditFormState, ToolId, UseCase } from "@/lib/types";

export function AuditForm() {
  const router = useRouter();
  const [form, setForm] = useState<AuditFormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setForm(loadForm());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveForm(form);
  }, [form, hydrated]);

  const update = useCallback((patch: Partial<AuditFormState>) => {
    setForm((f) => ({ ...f, ...patch }));
  }, []);

  const updateTool = (toolId: ToolId, patch: Partial<AuditFormState["tools"][0]>) => {
    setForm((f) => ({
      ...f,
      tools: f.tools.map((t) => (t.toolId === toolId ? { ...t, ...patch } : t)),
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const enabled = form.tools.filter((t) => t.enabled);
    if (enabled.length === 0) {
      setError("Enable at least one AI tool to audit.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Audit failed");
      sessionStorage.setItem(`audit-${data.result.id}`, JSON.stringify(data.result));
      router.push(`/results/${data.result.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!hydrated) {
    return <div className="animate-pulse h-96 rounded-2xl bg-slate-800/50" />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="grid gap-6 sm:grid-cols-3">
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Team size</span>
          <input
            type="number"
            min={1}
            value={form.teamSize}
            onChange={(e) => update({ teamSize: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-300">Primary use case</span>
          <select
            value={form.useCase}
            onChange={(e) => update({ useCase: e.target.value as UseCase })}
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white"
          >
            <option value="coding">Coding</option>
            <option value="writing">Writing</option>
            <option value="data">Data</option>
            <option value="research">Research</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Your AI tools</h2>
        {form.tools.map((t) => (
          <div
            key={t.toolId}
            className={`rounded-xl border p-4 transition ${
              t.enabled ? "border-emerald-500/40 bg-slate-800/80" : "border-slate-700 bg-slate-900/50"
            }`}
          >
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={t.enabled}
                onChange={(e) => updateTool(t.toolId, { enabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-500"
              />
              <span className="font-medium text-white">{TOOL_LABELS[t.toolId]}</span>
            </label>
            {t.enabled && (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs text-slate-400">Plan</span>
                  <select
                    value={t.plan}
                    onChange={(e) => updateTool(t.toolId, { plan: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-2 py-2 text-sm text-white"
                  >
                    {PLAN_OPTIONS[t.toolId].map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-slate-400">Monthly spend ($)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={t.monthlySpend || ""}
                    onChange={(e) =>
                      updateTool(t.toolId, { monthlySpend: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-2 py-2 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-400">Seats</span>
                  <input
                    type="number"
                    min={1}
                    value={t.seats}
                    onChange={(e) => updateTool(t.toolId, { seats: Number(e.target.value) || 1 })}
                    className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-2 py-2 text-sm text-white"
                  />
                </label>
              </div>
            )}
          </div>
        ))}
      </section>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-emerald-500 px-6 py-4 text-lg font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
      >
        {loading ? "Auditing your stack…" : "Run free audit"}
      </button>
      <p className="text-center text-xs text-slate-500">
        Form saves automatically — refresh-safe
      </p>
    </form>
  );
}
