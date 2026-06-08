-- ================================================
-- FINANCE MODULE
-- Run this in Supabase SQL Editor
-- ================================================

create table if not exists public.finance_eod_reports (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  report_date date not null,
  order_reference text,
  
  -- Income Sources
  ranna_cash numeric(10,2) default 0,
  ranna_card numeric(10,2) default 0,
  online_card numeric(10,2) default 0,
  online_cash numeric(10,2) default 0,
  just_eat_card numeric(10,2) default 0,
  just_eat_cash numeric(10,2) default 0,
  uber numeric(10,2) default 0,
  uber_ranna_deli numeric(10,2) default 0,
  deliveroo numeric(10,2) default 0,
  
  -- Expenses & Losses
  expense_amount numeric(10,2) default 0,
  expense_reason text,
  other_loss numeric(10,2) default 0,
  
  -- Totals
  total_sale numeric(10,2) default 0,
  total_cash_in_bag numeric(10,2) default 0,
  total_cash_in_till numeric(10,2) default 0,
  
  -- Additional
  other_info text,
  
  submitted_by text,
  created_at timestamptz default now()
);

-- Turn on RLS
alter table public.finance_eod_reports enable row level security;

-- 1. Create a security definer function to securely fetch the current user's branch
create or replace function public.get_user_branch()
returns text as $$
declare
  user_branch text;
begin
  select branch into user_branch
  from public.profiles
  where user_id = auth.uid();
  return user_branch;
end;
$$ language plpgsql security definer;

-- Admin: Can do everything
create policy "Admins can do everything on finance_eod_reports"
  on public.finance_eod_reports
  for all
  using (public.is_admin());

-- Managers/Staff: Can view only for their branch
create policy "Users can view own branch eod"
  on public.finance_eod_reports
  for select
  using (branch = public.get_user_branch());

-- Managers/Staff: Can insert only for their branch
create policy "Users can insert own branch eod"
  on public.finance_eod_reports
  for insert
  with check (branch = public.get_user_branch());

-- Managers/Staff: Can update only for their branch
create policy "Users can update own branch eod"
  on public.finance_eod_reports
  for update
  using (branch = public.get_user_branch());

-- Managers/Staff: Can delete only for their branch
create policy "Users can delete own branch eod"
  on public.finance_eod_reports
  for delete
  using (branch = public.get_user_branch());
