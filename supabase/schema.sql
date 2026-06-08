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
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null check (role in ('admin', 'manager', 'staff')),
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
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where user_id = auth.uid()
    and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- Owner can read all profiles
create policy "Owner can view all profiles"
  on public.profiles for select
  using (public.is_admin());


-- Any authenticated user can read their own profile
create policy "User can view own profile"
  on public.profiles for select
  using (user_id = auth.uid());

-- Owner can update all profiles
create policy "Owner can update all profiles"
  on public.profiles for update
  using (public.is_admin());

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
      where user_id = auth.uid() and role in ('admin', 'manager')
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
      where user_id = auth.uid() and role in ('admin', 'manager')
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

-- ================================================
-- USERS & ACCESS SCHEMA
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
  ('admin', 'Full access to all stores and system settings', true),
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
      where user_id = auth.uid() and role = 'admin'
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
      where user_id = auth.uid() and role = 'admin'
    )
  );

-- Seed basic permissions for admin
insert into public.role_permissions (role_name, section, can_view, can_edit) values
  ('admin', 'dashboard', true, true),
  ('admin', 'stores', true, true),
  ('admin', 'users', true, true),
  ('admin', 'documents', true, true),
  ('admin', 'compliance', true, true),
  ('admin', 'hr', true, true),
  ('admin', 'finance', true, true)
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

-- ================================================
-- MY PROFILE: NOTIFICATION PREFERENCES
-- ================================================

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade on update cascade,
  email_alerts boolean default true,
  push_notifications boolean default false,
  weekly_summary boolean default true,
  new_store_alerts boolean default false,
  updated_at timestamptz default now()
);

-- Trigger for updated_at
create trigger notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.handle_updated_at();

-- Enable RLS
alter table public.notification_preferences enable row level security;

-- Policies: Users can only see and manage their own preferences
create policy "Users can view own preferences" 
  on public.notification_preferences for select 
  using (user_id = auth.uid());

create policy "Users can update own preferences" 
  on public.notification_preferences for update 
  using (user_id = auth.uid());

create policy "Users can insert own preferences" 
  on public.notification_preferences for insert 
  with check (user_id = auth.uid());

-- ================================================
-- TRAINING MODULE (CROSS-STORE)
-- ================================================

create table if not exists public.training_modules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  is_certified boolean default false,
  validity_months integer,
  created_at timestamptz default now()
);

create table if not exists public.user_trainings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade on update cascade,
  module_id uuid not null references public.training_modules(id) on delete cascade on update cascade,
  assigned_by uuid references public.profiles(user_id) on delete set null on update cascade,
  assigned_at timestamptz default now(),
  due_date date,
  completed_at timestamptz,
  expires_at timestamptz,
  status text not null check (status in ('pending', 'completed')),
  certificate_url text
);

-- Enable RLS
alter table public.training_modules enable row level security;
alter table public.user_trainings enable row level security;

-- Policies for training_modules
create policy "Anyone can view training modules" 
  on public.training_modules for select 
  using (true);

create policy "Admins and managers can manage training modules" 
  on public.training_modules for all 
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role in ('admin', 'manager')
    )
  );

-- Policies for user_trainings
create policy "Users can view their own training records" 
  on public.user_trainings for select 
  using (user_id = auth.uid());

create policy "Admins and managers can view all training records" 
  on public.user_trainings for select 
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role in ('admin', 'manager')
    )
  );

create policy "Admins and managers can manage training records" 
  on public.user_trainings for all 
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() and role in ('admin', 'manager')
    )
  );

-- Users can update their own training to 'completed'
create policy "Users can complete their own training" 
  on public.user_trainings for update 
  using (user_id = auth.uid());

-- ================================================
-- DOCUMENT VAULT MODULE
-- ================================================

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  branch text, -- null means it applies to all branches
  file_url text not null,
  uploaded_by uuid references public.profiles(user_id) on delete set null on update cascade,
  uploaded_at timestamptz default now(),
  expires_at date,
  access_roles text[] not null default array['admin']::text[]
);

-- Enable RLS
alter table public.documents enable row level security;

-- Admins can do everything
create policy "Admins have full access to documents" 
  on public.documents for all 
  using (public.is_admin());

-- Users can view documents if their role is in access_roles AND the branch matches (or branch is null)
create policy "Users can view permitted documents" 
  on public.documents for select 
  using (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() 
      and role = any(documents.access_roles)
      and (documents.branch is null or documents.branch = profiles.branch)
    )
  );

-- Managers can insert documents for their own branch
create policy "Managers can insert documents" 
  on public.documents for insert 
  with check (
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() 
      and role = 'manager'
    )
  );

-- Managers can update documents they uploaded
create policy "Managers can update their own documents" 
  on public.documents for update 
  using (
    uploaded_by = auth.uid() and
    exists (
      select 1 from public.profiles
      where user_id = auth.uid() 
      and role = 'manager'
    )
  );

-- ================================================
-- BUSINESS INFORMATION MODULE
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Company Details
create table if not exists public.biz_company_details (
  id uuid primary key default gen_random_uuid(),
  registration_number text,
  vat_number text,
  utr_number text,
  registered_address text,
  created_at timestamptz default now()
);

-- 2. Lease & Property Records
create table if not exists public.biz_lease_property (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  landlord_name text,
  landlord_contact text,
  rent_amount numeric,
  next_rent_review date,
  break_clause date,
  expiry_date date,
  created_at timestamptz default now()
);

-- 3. Banking & EPOS Details
create table if not exists public.biz_banking_epos (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  bank_name text,
  sort_code text,
  account_number text,
  epos_provider text,
  terminal_ids text,
  created_at timestamptz default now()
);

-- 4. Third Party Platforms
create table if not exists public.biz_third_party (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  platform_name text not null, -- e.g. UberEats, JustEat
  login_email text,
  commission_rate numeric,
  tablet_id text,
  created_at timestamptz default now()
);

-- 5. Supplier Directory
create table if not exists public.biz_suppliers (
  id uuid primary key default gen_random_uuid(),
  branch text, -- null means company-wide
  category text, -- e.g. Meat, Veg, Packaging
  supplier_name text not null,
  contact_person text,
  email text,
  phone text,
  delivery_days text,
  created_at timestamptz default now()
);

-- 6. Vehicle Management
create table if not exists public.biz_vehicles (
  id uuid primary key default gen_random_uuid(),
  branch text, -- null means pool vehicle
  registration_plate text not null,
  make_model text,
  assigned_to text,
  mot_expiry date,
  tax_expiry date,
  insurance_expiry date,
  created_at timestamptz default now()
);

-- 7. Utilities
create table if not exists public.biz_utilities (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  utility_type text not null, -- Gas, Water, Electric, Internet
  provider_name text,
  account_number text,
  contract_expiry date,
  created_at timestamptz default now()
);

-- 8. Accountant Details
create table if not exists public.biz_accountants (
  id uuid primary key default gen_random_uuid(),
  firm_name text not null,
  contact_person text,
  email text,
  phone text,
  services_provided text,
  created_at timestamptz default now()
);

-- 9. Legal Representation
create table if not exists public.biz_legal_reps (
  id uuid primary key default gen_random_uuid(),
  firm_name text not null,
  specialty text,
  contact_person text,
  email text,
  phone text,
  created_at timestamptz default now()
);

-- 10. Licensing
create table if not exists public.biz_licensing (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  licence_type text not null, -- Premises, Late Night, Alcohol
  dps_name text,
  expiry_date date,
  created_at timestamptz default now()
);

-- 11. Website & Digital
create table if not exists public.biz_websites (
  id uuid primary key default gen_random_uuid(),
  domain_name text not null,
  registrar text,
  hosting_provider text,
  cms_login_url text,
  expiry_date date,
  created_at timestamptz default now()
);

-- 12. Maintenance Contractors
create table if not exists public.biz_maintenance (
  id uuid primary key default gen_random_uuid(),
  branch text, -- null means company-wide
  trade_category text not null, -- Plumber, Electrician, HVAC
  contractor_name text not null,
  contact_person text,
  email text,
  phone text,
  callout_fee numeric,
  created_at timestamptz default now()
);

-- ================================================
-- ROW LEVEL SECURITY
-- ================================================

-- Helper function to enable RLS and standard policies quickly
do $$ 
declare 
  t text; 
  tables text[] := array[
    'biz_company_details', 'biz_lease_property', 'biz_banking_epos', 
    'biz_third_party', 'biz_suppliers', 'biz_vehicles', 
    'biz_utilities', 'biz_accountants', 'biz_legal_reps', 
    'biz_licensing', 'biz_websites', 'biz_maintenance'
  ];
begin
  foreach t in array tables
  loop
    -- Enable RLS
    execute format('alter table public.%I enable row level security', t);
    
    -- Admins have full access
    execute format('create policy "Admins have full access" on public.%I for all using (public.is_admin())', t);
    
    -- If table has a branch column, managers/staff can view their branch or company-wide records
    if exists (select from information_schema.columns where table_name = t and column_name = 'branch') then
      execute format('
        create policy "Users can view branch records" on public.%I for select using (
          branch is null or branch = (select branch from public.profiles where user_id = auth.uid())
        )
      ', t);
      
      -- Managers can insert/update their own branch records
      execute format('
        create policy "Managers can insert branch records" on public.%I for insert with check (
          exists (select 1 from public.profiles where user_id = auth.uid() and role = ''manager'') and
          (branch is null or branch = (select branch from public.profiles where user_id = auth.uid()))
        )
      ', t);
      
      execute format('
        create policy "Managers can update branch records" on public.%I for update using (
          exists (select 1 from public.profiles where user_id = auth.uid() and role = ''manager'') and
          (branch is null or branch = (select branch from public.profiles where user_id = auth.uid()))
        )
      ', t);
    else
      -- If no branch column (like accountants/legal), everyone can view
      execute format('create policy "Users can view global records" on public.%I for select using (true)', t);
    end if;
  end loop;
end $$;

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

-- Admin: Can do everything
create policy "Admins can do everything on finance_eod_reports"
  on public.finance_eod_reports
  for all
  using (
    exists (
      select 1 from public.profiles ur
      where ur.user_id = auth.uid()
      and ur.role = 'admin'
    )
  );

-- Managers: Can insert and view only for their branch
create policy "Managers can view own branch eod"
  on public.finance_eod_reports
  for select
  using (
    exists (
      select 1 from public.profiles ur
      where ur.user_id = auth.uid()
      and ur.branch = finance_eod_reports.branch
    )
  );

create policy "Managers can insert own branch eod"
  on public.finance_eod_reports
  for insert
  with check (
    exists (
      select 1 from public.profiles ur
      where ur.user_id = auth.uid()
      and ur.branch = finance_eod_reports.branch
    )
  );

create policy "Managers can update own branch eod"
  on public.finance_eod_reports
  for update
  using (
    exists (
      select 1 from public.profiles ur
      where ur.user_id = auth.uid()
      and ur.branch = finance_eod_reports.branch
    )
  );

create policy "Managers can delete own branch eod"
  on public.finance_eod_reports
  for delete
  using (
    exists (
      select 1 from public.profiles ur
      where ur.user_id = auth.uid()
      and ur.branch = finance_eod_reports.branch
    )
  );
