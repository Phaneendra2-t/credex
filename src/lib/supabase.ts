import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { AuditResult, LeadPayload } from "./types";

export type DbAuditRow = {
  id: string;
  form_data: unknown;
  result_data: unknown;
  public_payload: unknown;
  created_at?: string;
};

export type DbLeadRow = {
  email: string;
  company_name?: string | null;
  role?: string | null;
  team_size?: number | null;
  audit_id: string;
  monthly_savings: number;
};

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key);
  return client;
}

export async function persistAudit(result: AuditResult, form: unknown): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb.from("audits").upsert({
    id: result.id,
    form_data: form,
    result_data: result,
    public_payload: result.publicPayload,
  });
  return !error;
}

export async function fetchPublicAudit(id: string): Promise<DbAuditRow | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from("audits")
    .select("id, public_payload, created_at")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return data as DbAuditRow;
}

export async function persistLead(lead: LeadPayload): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb.from("leads").insert({
    email: lead.email,
    company_name: lead.companyName ?? null,
    role: lead.role ?? null,
    team_size: lead.teamSize ?? null,
    audit_id: lead.auditId,
    monthly_savings: lead.monthlySavings,
  });
  return !error;
}

// In-memory fallback for local dev without Supabase
const memoryAudits = new Map<string, DbAuditRow>();
const memoryLeads: DbLeadRow[] = [];

export function memoryPersistAudit(result: AuditResult, form: unknown): void {
  memoryAudits.set(result.id, {
    id: result.id,
    form_data: form,
    result_data: result,
    public_payload: result.publicPayload,
    created_at: new Date().toISOString(),
  });
}

export function memoryFetchAudit(id: string): DbAuditRow | null {
  return memoryAudits.get(id) ?? null;
}

export function memoryPersistLead(lead: LeadPayload): void {
  memoryLeads.push({
    email: lead.email,
    company_name: lead.companyName ?? null,
    role: lead.role ?? null,
    team_size: lead.teamSize ?? null,
    audit_id: lead.auditId,
    monthly_savings: lead.monthlySavings,
  });
}
