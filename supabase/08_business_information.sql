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
