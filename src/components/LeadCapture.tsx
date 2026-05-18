"use client";

import { useState } from "react";

interface Props {
  auditId: string;
  monthlySavings: number;
  isOptimal: boolean;
}

export function LeadCapture({ auditId, monthlySavings, isOptimal }: Props) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName: company || undefined,
          role: role || undefined,
          teamSize: teamSize ? Number(teamSize) : undefined,
          auditId,
          monthlySavings,
          website,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <p className="text-center text-emerald-400 py-8">
        Check your inbox — we sent a confirmation with your audit link.
      </p>
    );
  }

  return (
    <section id="lead" className="rounded-2xl border border-slate-700 bg-slate-800/40 p-8">
      <h2 className="text-xl font-semibold text-white">
        {isOptimal
          ? "Notify me when new optimizations apply"
          : "Get your full report by email"}
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        {isOptimal
          ? "We'll email you when pricing changes affect your stack."
          : "We'll send your shareable audit link and next steps."}
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
        />
        <input
          type="email"
          required
          placeholder="Work email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-white"
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Company (optional)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white text-sm"
          />
          <input
            type="text"
            placeholder="Role (optional)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white text-sm"
          />
          <input
            type="number"
            placeholder="Team size"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full rounded-lg bg-white px-4 py-3 font-semibold text-slate-950 hover:bg-slate-200 disabled:opacity-50"
        >
          {status === "loading" ? "Sending…" : isOptimal ? "Subscribe to updates" : "Email my audit"}
        </button>
        {status === "error" && (
          <p className="text-red-400 text-sm">Something went wrong. Try again.</p>
        )}
      </form>
    </section>
  );
}
