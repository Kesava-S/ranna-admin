-- ================================================
-- USERS & ACCESS SCHEMA
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Create Roles table
create table if not exists public.roles (
  name text primary key,
  description text,
  is_system boolean default false,
  created_at timestamptz default now()
);

-- Seed core roles
insert into public.roles (name, description, is_system) values
  ('owner', 'Full access to all stores and system settings', true),
  ('manager', 'Management access to assigned store', true),
  ('staff', 'Basic access to assigned store', true)
on conflict (name) do nothing;

-- Enable RLS
alter table public.roles enable row level security;

create policy "Authenticated users can view roles"
  on public.roles for select
  using (auth.role() = 'authenticated');

create policy "Owners can manage roles"
  on public.roles for all
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role = 'owner'
    )
  );

-- 2. Create Role Permissions table
create table if not exists public.role_permissions (
  id uuid primary key default uuid_generate_v4(),
  role_name text not null references public.roles(name) on delete cascade on update cascade,
  section text not null,
  can_view boolean default false,
  can_edit boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (role_name, section)
);

create trigger role_permissions_updated_at
  before update on public.role_permissions
  for each row execute function public.handle_updated_at();

alter table public.role_permissions enable row level security;

create policy "Authenticated users can view role permissions"
  on public.role_permissions for select
  using (auth.role() = 'authenticated');

create policy "Owners can manage role permissions"
  on public.role_permissions for all
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role = 'owner'
    )
  );

-- Seed basic permissions for owner
insert into public.role_permissions (role_name, section, can_view, can_edit) values
  ('owner', 'dashboard', true, true),
  ('owner', 'stores', true, true),
  ('owner', 'users', true, true),
  ('owner', 'documents', true, true),
  ('owner', 'compliance', true, true),
  ('owner', 'hr', true, true),
  ('owner', 'finance', true, true)
on conflict (role_name, section) do nothing;

-- 3. Modify Profiles table to link to Roles
-- Drop the check constraint so we can have dynamic roles
alter table public.profiles drop constraint if exists profiles_role_check;

alter table public.profiles drop constraint if exists profiles_role_fkey;
alter table public.profiles
  add constraint profiles_role_fkey foreign key (role) references public.roles(name) on update cascade;

-- Grant permissions
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
