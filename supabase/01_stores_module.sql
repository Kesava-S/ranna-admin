-- ================================================
-- STORE MODULE SCHEMA
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Create stores table
create table if not exists public.stores (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  status text not null default 'Active' check (status in ('Active', 'Inactive', 'Deactivated')),
  location text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Trigger for updated_at
create trigger stores_updated_at
  before update on public.stores
  for each row execute function public.handle_updated_at();

-- Enable RLS
alter table public.stores enable row level security;

-- Policies for stores
create policy "Authenticated users can view stores"
  on public.stores for select
  using (auth.role() = 'authenticated');

create policy "Owners and managers can manage stores"
  on public.stores for all
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role in ('owner', 'manager')
    )
  );

-- 2. Link profiles to stores
-- First, ensure stores exist for any existing branches in profiles to avoid foreign key violations.
insert into public.stores (name)
select distinct branch from public.profiles where branch is not null
on conflict (name) do nothing;

-- Add foreign key constraint to profiles.branch
alter table public.profiles
drop constraint if exists profiles_branch_fkey,
add constraint profiles_branch_fkey
  foreign key (branch) references public.stores(name) on update cascade on delete set null;

-- 3. Create store onboarding tasks table (global list of tasks)
create table if not exists public.store_onboarding_tasks (
  id uuid primary key default uuid_generate_v4(),
  category text not null,
  task_name text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.store_onboarding_tasks enable row level security;

create policy "Authenticated users can view onboarding tasks"
  on public.store_onboarding_tasks for select
  using (auth.role() = 'authenticated');

create policy "Owners and managers can manage onboarding tasks"
  on public.store_onboarding_tasks for all
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role in ('owner', 'manager')
    )
  );

-- 4. Create store onboarding checks table (per-store progress)
create table if not exists public.store_onboarding_checks (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references public.stores(id) on delete cascade,
  task_id uuid not null references public.store_onboarding_tasks(id) on delete cascade,
  status text not null default 'Pending' check (status in ('Pending', 'Completed')),
  completed_at timestamptz,
  completed_by uuid references auth.users(id),
  updated_at timestamptz default now(),
  unique (store_id, task_id)
);

create trigger onboarding_checks_updated_at
  before update on public.store_onboarding_checks
  for each row execute function public.handle_updated_at();

alter table public.store_onboarding_checks enable row level security;

create policy "Authenticated users can view onboarding checks"
  on public.store_onboarding_checks for select
  using (auth.role() = 'authenticated');

create policy "Authenticated users can update onboarding checks"
  on public.store_onboarding_checks for all
  using (auth.role() = 'authenticated');

-- Seed stores from mock data
insert into public.stores (name, location, status)
values 
  ('Dalston', 'Kingsland High St, London', 'Active'),
  ('Bow', 'Roman Road, London', 'Active'),
  ('Southwoodford', 'George Lane, London', 'Active'),
  ('Old Kent Road', 'Old Kent Road, London', 'Active'),
  ('Walthamstow', 'Hoe Street, London', 'Active')
on conflict (name) do nothing;

-- Seed onboarding tasks
insert into public.store_onboarding_tasks (category, task_name)
values
  ('Legal', 'Sign lease agreement'),
  ('Legal', 'Register for Food Hygiene Certificate'),
  ('Legal', 'Obtain Public Liability Insurance'),
  ('Operations', 'Set up Wi-Fi and Internet'),
  ('Operations', 'Order POS System'),
  ('Operations', 'Install CCTV system'),
  ('Operations', 'Sign waste management contract'),
  ('Staff', 'Hire Store Manager'),
  ('Staff', 'Hire Kitchen Staff'),
  ('Staff', 'Complete initial staff training'),
  ('Marketing', 'Add store to Google My Business'),
  ('Marketing', 'Set up Uber Eats profile'),
  ('Marketing', 'Set up Just Eat profile')
on conflict do nothing;

-- Grant permissions for new tables
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all functions in schema public to postgres, anon, authenticated, service_role;
