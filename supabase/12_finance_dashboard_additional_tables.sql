-- ================================================
-- FINANCE DASHBOARD ADDITIONAL TABLES
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Create Platform Payouts Table
create table if not exists public.platform_payouts (
  id uuid primary key default gen_random_uuid(),
  week_reference text not null, -- e.g., "2026-W23"
  platform text not null, -- "Just Eat", "Uber", "Deliveroo"
  amount numeric(10,2) default 0,
  settlement_date date not null,
  notes text,
  created_at timestamptz default now()
);

-- Turn on RLS for Platform Payouts
alter table public.platform_payouts enable row level security;

-- Admin: Can do everything
create policy "Admins can do everything on platform_payouts"
  on public.platform_payouts
  for all
  using (public.is_admin())
  with check (public.is_admin());


-- 2. Create Financial Records Table (Metadata only, no file storage required)
create table if not exists public.financial_records (
  id uuid primary key default gen_random_uuid(),
  record_date date not null,
  document_type text not null, -- "Invoice", "Statement", "VAT Record", "Other"
  branch text, -- Can be null for business-wide, or branch name
  amount numeric(10,2) default 0,
  file_name text not null,
  file_size text,
  notes text,
  created_at timestamptz default now()
);

-- Turn on RLS for Financial Records
alter table public.financial_records enable row level security;

-- Admin: Can do everything
create policy "Admins can do everything on financial_records"
  on public.financial_records
  for all
  using (public.is_admin())
  with check (public.is_admin());
