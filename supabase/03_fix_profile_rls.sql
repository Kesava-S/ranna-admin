-- ================================================
-- FIX: Allow Admins to update any user profile

drop policy if exists "Owner can update all profiles" on public.profiles;
create policy "Admin can update all profiles"
  on public.profiles for update
  using (public.is_admin());
