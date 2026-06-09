-- Rota & Attendance Module Migration
-- Execute this in the Supabase Dashboard SQL Editor

-- 1. Create tables
CREATE TABLE IF NOT EXISTS public.attendance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  branch text NOT NULL,
  clock_in timestamptz NOT NULL DEFAULT now(),
  clock_out timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.absence_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text NOT NULL CHECK (reason IN ('Sickness', 'Holiday', 'Unauthorised', 'Maternity/Paternity', 'Other')),
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Turn on RLS
ALTER TABLE public.attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.absence_logs ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies for attendance_logs
DROP POLICY IF EXISTS "Admins can do everything on attendance_logs" ON public.attendance_logs;
CREATE POLICY "Admins can do everything on attendance_logs" 
  ON public.attendance_logs FOR ALL USING (
    exists (select 1 from public.profiles where profiles.user_id = auth.uid() and profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Managers can view branch attendance_logs" ON public.attendance_logs;
CREATE POLICY "Managers can view branch attendance_logs" 
  ON public.attendance_logs FOR SELECT USING (
    exists (
      select 1 from public.profiles mgr 
      join public.profiles emp on emp.branch = mgr.branch
      where mgr.user_id = auth.uid() and mgr.role = 'manager' and emp.user_id = attendance_logs.user_id
    )
  );

DROP POLICY IF EXISTS "Managers can insert/update branch attendance_logs" ON public.attendance_logs;
CREATE POLICY "Managers can insert/update branch attendance_logs" 
  ON public.attendance_logs FOR ALL USING (
    exists (
      select 1 from public.profiles mgr 
      join public.profiles emp on emp.branch = mgr.branch
      where mgr.user_id = auth.uid() and mgr.role = 'manager' and emp.user_id = attendance_logs.user_id
    )
  );

DROP POLICY IF EXISTS "Staff can view own attendance_logs" ON public.attendance_logs;
CREATE POLICY "Staff can view own attendance_logs" 
  ON public.attendance_logs FOR SELECT USING (
    auth.uid() = user_id
  );

DROP POLICY IF EXISTS "Staff can insert/update own attendance_logs" ON public.attendance_logs;
CREATE POLICY "Staff can insert/update own attendance_logs" 
  ON public.attendance_logs FOR INSERT WITH CHECK (
    auth.uid() = user_id
  );

-- RLS Policies for absence_logs
DROP POLICY IF EXISTS "Admins can do everything on absence_logs" ON public.absence_logs;
CREATE POLICY "Admins can do everything on absence_logs" 
  ON public.absence_logs FOR ALL USING (
    exists (select 1 from public.profiles where profiles.user_id = auth.uid() and profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Managers can view branch absence_logs" ON public.absence_logs;
CREATE POLICY "Managers can view branch absence_logs" 
  ON public.absence_logs FOR SELECT USING (
    exists (
      select 1 from public.profiles mgr 
      join public.profiles emp on emp.branch = mgr.branch
      where mgr.user_id = auth.uid() and mgr.role = 'manager' and emp.user_id = absence_logs.user_id
    )
  );

DROP POLICY IF EXISTS "Managers can update branch absence_logs" ON public.absence_logs;
CREATE POLICY "Managers can update branch absence_logs" 
  ON public.absence_logs FOR UPDATE USING (
    exists (
      select 1 from public.profiles mgr 
      join public.profiles emp on emp.branch = mgr.branch
      where mgr.user_id = auth.uid() and mgr.role = 'manager' and emp.user_id = absence_logs.user_id
    )
  );

DROP POLICY IF EXISTS "Staff can view own absence_logs" ON public.absence_logs;
CREATE POLICY "Staff can view own absence_logs" 
  ON public.absence_logs FOR SELECT USING (
    auth.uid() = user_id
  );

DROP POLICY IF EXISTS "Staff can submit own absence_logs" ON public.absence_logs;
CREATE POLICY "Staff can submit own absence_logs" 
  ON public.absence_logs FOR INSERT WITH CHECK (
    auth.uid() = user_id
  );

-- 4. Seed sample data dynamically using the emails from auth.users
DO $$
DECLARE
  staff_uuid uuid;
  manager_uuid uuid;
BEGIN
  -- Retrieve user IDs
  SELECT id INTO staff_uuid FROM auth.users WHERE email = 'staff@ranna.co.uk' LIMIT 1;
  SELECT id INTO manager_uuid FROM auth.users WHERE email = 'manager@ranna.co.uk' LIMIT 1;

  -- Seed only if we found the users and table is empty
  IF staff_uuid IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.attendance_logs) THEN
    -- Active (live) clock-ins
    INSERT INTO public.attendance_logs (user_id, branch, clock_in, clock_out, notes) VALUES
      (staff_uuid, 'Ranna 2 (Dalston)', now() - interval '2 hours', NULL, 'Regular shift'),
      (manager_uuid, 'Ranna 2 (Dalston)', now() - interval '4 hours', NULL, 'Manager duty');

    -- Past completed shifts
    INSERT INTO public.attendance_logs (user_id, branch, clock_in, clock_out, notes) VALUES
      (staff_uuid, 'Ranna 2 (Dalston)', now() - interval '1 day 4 hours', now() - interval '1 day', 'FOH Shift'),
      (staff_uuid, 'Ranna 1 (BOW)', now() - interval '2 days 6 hours', now() - interval '2 days', 'Cross-store cover'),
      (staff_uuid, 'Ranna 2 (Dalston)', now() - interval '3 days 8 hours', now() - interval '3 days 1 hour', 'FOH Shift'),
      (manager_uuid, 'Ranna 2 (Dalston)', now() - interval '2 days 9 hours', now() - interval '2 days 1 hour', 'Weekly planning');
  END IF;

  IF staff_uuid IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.absence_logs) THEN
    INSERT INTO public.absence_logs (user_id, start_date, end_date, reason, status, notes) VALUES
      (staff_uuid, (now() - interval '30 days')::date, (now() - interval '28 days')::date, 'Sickness', 'Approved', 'Flu symptoms'),
      (staff_uuid, (now() - interval '15 days')::date, (now() - interval '15 days')::date, 'Sickness', 'Approved', 'Dental appointment'),
      (staff_uuid, (now() - interval '5 days')::date, (now() - interval '5 days')::date, 'Unauthorised', 'Pending', 'No show'),
      (staff_uuid, (now() + interval '10 days')::date, (now() + interval '17 days')::date, 'Holiday', 'Pending', 'Summer trip');
  END IF;
END $$;
