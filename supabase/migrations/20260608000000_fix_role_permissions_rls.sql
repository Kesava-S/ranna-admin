DROP POLICY IF EXISTS "Owners can manage role permissions" ON public.role_permissions;

CREATE POLICY "Owners can manage role permissions"
  ON public.role_permissions FOR ALL
  USING (public.is_admin());
