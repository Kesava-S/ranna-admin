-- ================================================
-- RANNA ADMIN — SEED DATA
-- ================================================
-- IMPORTANT: Read steps below before running this.
-- You must create auth users FIRST to get their UUIDs,
-- then paste those UUIDs here before running this file.
-- ================================================

-- Step 1: After creating auth users, run this query
-- in SQL Editor to get their UUIDs:
--
-- select id, email from auth.users
-- where email in (
--   'admin@ranna.co.uk',
--   'manager@ranna.co.uk',
--   'staff@ranna.co.uk'
-- );
--
-- Copy the UUIDs and replace the placeholders below.
-- ================================================

-- REPLACE THESE 3 UUIDS with real values from auth.users
-- Do not use these fake values — they are placeholders only

do $$
declare
  admin_uuid   uuid;
  manager_uuid uuid;
  staff_uuid   uuid;
begin

  -- Get UUIDs automatically from auth.users by email
  -- No manual UUID copy needed — this does it for you
  select id into admin_uuid
    from auth.users where email = 'admin@ranna.co.uk' limit 1;

  select id into manager_uuid
    from auth.users where email = 'manager@ranna.co.uk' limit 1;

  select id into staff_uuid
    from auth.users where email = 'staff@ranna.co.uk' limit 1;

  -- Safety check: stop if any user not found
  if admin_uuid is null then
    raise exception 'User admin@ranna.co.uk not found in auth.users. Create the user first in Authentication > Users.';
  end if;

  if manager_uuid is null then
    raise exception 'User manager@ranna.co.uk not found in auth.users. Create the user first in Authentication > Users.';
  end if;

  if staff_uuid is null then
    raise exception 'User staff@ranna.co.uk not found in auth.users. Create the user first in Authentication > Users.';
  end if;

  -- Insert profiles (skip if already exists)
  insert into public.profiles (user_id, email, full_name, role, branch, is_active)
  values
    (
      admin_uuid,
      'admin@ranna.co.uk',
      'Ranna Admin',
      'owner',
      null,
      true
    ),
    (
      manager_uuid,
      'manager@ranna.co.uk',
      'Ranna Manager',
      'manager',
      'Dalston',
      true
    ),
    (
      staff_uuid,
      'staff@ranna.co.uk',
      'Ranna Staff',
      'staff',
      'Dalston',
      true
    )
  on conflict (email) do update set
    user_id = excluded.user_id,
    role = excluded.role,
    branch = excluded.branch,
    updated_at = now();

  raise notice 'Seed completed successfully.';
  raise notice 'Admin UUID: %', admin_uuid;
  raise notice 'Manager UUID: %', manager_uuid;
  raise notice 'Staff UUID: %', staff_uuid;

end $$;

-- Verify seed worked — run this to confirm:
-- select id, user_id, email, role, branch, is_active from public.profiles;
