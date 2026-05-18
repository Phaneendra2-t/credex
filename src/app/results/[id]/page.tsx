import { AuditResultsClient } from "./client";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AuditResultsClient auditId={id} />;
}
