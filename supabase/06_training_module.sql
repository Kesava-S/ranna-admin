-- ================================================
-- TRAINING MODULE (CROSS-STORE)
-- Run this in Supabase SQL Editor
-- ================================================

-- Add UNIQUE constraint to profiles.user_id so we can reference it
alter table public.profiles add constraint profiles_user_id_key unique (user_id);

create table if not exists public.training_modules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  is_certified boolean default false,
  validity_months integer, -- e.g., 12 or 24 months. null means no expiry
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
