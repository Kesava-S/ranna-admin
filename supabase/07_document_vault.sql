-- ================================================
-- DOCUMENT VAULT MODULE
-- Run this in Supabase SQL Editor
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
  access_roles text[] not null default array['admin']::text[] -- Roles allowed to view this document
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
