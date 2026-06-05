-- ================================================
-- RANNA ADMIN — DATABASE SCHEMA
-- Run this first in Supabase SQL Editor
-- ================================================

-- Enable UUID extension (already enabled in Supabase by default)
create extension if not exists "uuid-ossp";

-- ================================================
-- TABLE: profiles
-- Linked to Supabase auth.users via user_id (UUID)
-- This is the only table needed for auth right now
-- ================================================

create table if not exists public.profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null check (role in ('owner', 'manager', 'staff')),
  branch text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Index for fast lookup by user_id
create index if not exists profiles_user_id_idx on public.profiles(user_id);

-- Index for fast lookup by email
create index if not exists profiles_email_idx on public.profiles(email);

-- ================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================

alter table public.profiles enable row level security;

-- Security definer function to avoid infinite recursion in policies
create or replace function public.is_owner()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where user_id = auth.uid()
    and role = 'owner'
  );
end;
$$ language plpgsql security definer;

-- Owner can read all profiles
create policy "Owner can view all profiles"
  on public.profiles for select
  using (public.is_owner());


-- Any authenticated user can read their own profile
create policy "User can view own profile"
  on public.profiles for select
  using (user_id = auth.uid());

-- Any authenticated user can update their own profile
create policy "User can update own profile"
  on public.profiles for update
  using (user_id = auth.uid());

-- Service role can do everything (used by server-side code)
create policy "Service role full access"
  on public.profiles for all
  using (auth.role() = 'service_role');

-- ================================================
-- FUNCTION: auto-update updated_at on row change
-- ================================================

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ================================================
-- FUNCTION: auto-create profile when auth user is created
-- This fires when a new user signs up via Supabase Auth
-- ================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'staff')
  )
  on conflict (email) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ================================================
-- PERMISSIONS
-- Resolve "permission denied for schema public"
-- ================================================

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all functions in schema public to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to postgres, anon, authenticated, service_role;

-- ================================================
-- TABLE: store_display_items
-- Stores checklist items themselves
-- ================================================

create table if not exists public.store_display_items (
  id text primary key, -- 'D1', 'D2', etc.
  num integer not null,
  name text not null,
  category text not null,
  reference text,
  note text,
  files jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- ================================================
-- TABLE: store_display_checks
-- Persists display status and R2 file info per branch
-- ================================================

create table if not exists public.store_display_checks (
  id uuid primary key default uuid_generate_v4(),
  item_id text not null references public.store_display_items(id) on delete cascade,
  branch text not null,  -- e.g., 'Dalston', 'Bow', etc.
  status text not null check (status in ('Displayed', 'Missing', 'Needs Replacing')),
  photo_url text,
  photo_key text,
  last_checked date default current_date,
  updated_at timestamptz default now(),
  unique (item_id, branch)
);

-- Enable RLS
alter table public.store_display_items enable row level security;
alter table public.store_display_checks enable row level security;

-- Policies for store_display_items
drop policy if exists "Authenticated users can view display items" on public.store_display_items;
create policy "Authenticated users can view display items"
  on public.store_display_items for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can modify display items" on public.store_display_items;
create policy "Authenticated users can modify display items"
  on public.store_display_items for all
  using (auth.role() = 'authenticated');

-- Policies for store_display_checks
drop policy if exists "Authenticated users can view store display checks" on public.store_display_checks;
create policy "Authenticated users can view store display checks"
  on public.store_display_checks for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can modify store display checks" on public.store_display_checks;
create policy "Authenticated users can modify store display checks"
  on public.store_display_checks for all
  using (auth.role() = 'authenticated');

-- Grant permissions
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all functions in schema public to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to postgres, anon, authenticated, service_role;



