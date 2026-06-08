-- ================================================
-- COMPLIANCE MODULE
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Fire Drills Log
create table if not exists public.compliance_fire_drills (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  drill_date date not null,
  conducted_by text not null,
  evacuation_time_seconds integer,
  status text check (status in ('Pass', 'Fail', 'Needs Improvement')),
  notes text,
  created_at timestamptz default now()
);

-- 2. Annual Policy Reviews
create table if not exists public.compliance_policies (
  id uuid primary key default gen_random_uuid(),
  policy_name text not null,
  last_reviewed_date date,
  next_review_date date not null,
  reviewed_by text,
  document_url text, -- link to google doc or pdf
  status text check (status in ('Compliant', 'Action Required', 'Overdue')),
  created_at timestamptz default now()
);

-- RLS Fire Drills
alter table public.compliance_fire_drills enable row level security;
create policy "Admins have full access" on public.compliance_fire_drills for all using (public.is_admin());
create policy "Users can view branch records" on public.compliance_fire_drills for select using (
  branch = (select branch from public.profiles where user_id = auth.uid())
);
create policy "Managers can insert branch records" on public.compliance_fire_drills for insert with check (
  exists (select 1 from public.profiles where user_id = auth.uid() and role = 'manager') and
  branch = (select branch from public.profiles where user_id = auth.uid())
);

-- RLS Policies (Company-wide, so everyone can view, only admins can edit)
alter table public.compliance_policies enable row level security;
create policy "Admins have full access" on public.compliance_policies for all using (public.is_admin());
create policy "Users can view policies" on public.compliance_policies for select using (true);
