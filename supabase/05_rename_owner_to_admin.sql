-- ================================================
-- MIGRATION: RENAME OWNER TO ADMIN
-- Run this in Supabase SQL Editor
-- ================================================

-- 1. Update the roles table
update public.roles 
set name = 'admin' 
where name = 'owner';

-- 2. Update the role_permissions table
update public.role_permissions 
set role_name = 'admin' 
where role_name = 'owner';

-- 3. Update the profiles table
update public.profiles 
set role = 'admin' 
where role = 'owner';

-- 4. Recreate the security definer function to check for admin instead of owner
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

-- 5. Update RLS policies on profiles table that used the old function
drop policy if exists "Owner can view all profiles" on public.profiles;
drop policy if exists "Owner can update all profiles" on public.profiles;

create policy "Admin can view all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "Admin can update all profiles"
  on public.profiles for update
  using (public.is_admin());
