import type { Metadata } from "next";
import { fetchPublicAudit, memoryFetchAudit } from "@/lib/supabase";
import type { PublicAuditPayload } from "@/lib/types";
import { ShareResults } from "./share-results";

async function getPayload(id: string): Promise<PublicAuditPayload | null> {
  const row = (await fetchPublicAudit(id)) ?? memoryFetchAudit(id);
  if (!row?.public_payload) return null;
  return row.public_payload as PublicAuditPayload;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const payload = await getPayload(id);
  const savings = payload?.totalMonthlySavings ?? 0;
  const title = savings > 0
    ? `Saving $${savings}/mo on AI tools — Credex Audit`
    : "AI stack audit — Credex";
  const description = payload
    ? `${payload.teamSize}-person team · ${payload.useCase} · $${savings}/mo potential savings`
    : "Free AI spend audit";

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://credex-audit.vercel.app";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${base}/share/${id}`,
      siteName: "Credex AI Audit",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const payload = await getPayload(id);

  if (!payload) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-slate-400">Audit not found.</p>
      </main>
    );
  }

  return <ShareResults payload={payload} auditId={id} />;
}
