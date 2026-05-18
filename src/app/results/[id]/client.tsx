"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AuditResults } from "@/components/AuditResults";
import type { AuditResult } from "@/lib/types";

export function AuditResultsClient({ auditId }: { auditId: string }) {
  const [result, setResult] = useState<AuditResult | null>(null);
  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? "";

  useEffect(() => {
    const cached = sessionStorage.getItem(`audit-${auditId}`);
    if (cached) {
      try {
        setResult(JSON.parse(cached) as AuditResult);
      } catch {
        /* ignore */
      }
    }
  }, [auditId]);

  if (!result) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-slate-400">Loading audit… or run a new one.</p>
        <Link href="/" className="mt-4 text-emerald-400 hover:underline">
          Start audit
        </Link>
      </main>
    );
  }

  const shareUrl = `${appUrl}/share/${auditId}`;

  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-3xl px-4">
        <Link href="/" className="text-sm text-slate-500 hover:text-emerald-400">
          ← New audit
        </Link>
        <div className="mt-8">
          <AuditResults result={result} shareUrl={shareUrl} />
        </div>
      </div>
    </main>
  );
}
