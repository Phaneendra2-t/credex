-- Run in Supabase SQL editor

create table if not exists audits (
  id text primary key,
  form_data jsonb not null,
  result_data jsonb not null,
  public_payload jsonb not null,
  created_at timestamptz default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_name text,
  role text,
  team_size int,
  audit_id text not null references audits(id),
  monthly_savings numeric not null default 0,
  created_at timestamptz default now()
);

create index if not exists leads_email_idx on leads(email);
create index if not exists audits_created_idx on audits(created_at desc);

alter table audits enable row level security;
alter table leads enable row level security;

-- Service role bypasses RLS; no public policies needed for MVP
