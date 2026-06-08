-- This script fixes the RLS policies for finance_eod_reports by using security definer functions
-- to prevent recursive queries and RLS evaluation failures during inserts.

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

-- 2. Drop existing problematic policies
drop policy if exists "Admins can do everything on finance_eod_reports" on public.finance_eod_reports;
drop policy if exists "Managers can view own branch eod" on public.finance_eod_reports;
drop policy if exists "Managers can insert own branch eod" on public.finance_eod_reports;
drop policy if exists "Managers can update own branch eod" on public.finance_eod_reports;
drop policy if exists "Managers can delete own branch eod" on public.finance_eod_reports;

-- 3. Re-create robust policies using our security definer functions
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
