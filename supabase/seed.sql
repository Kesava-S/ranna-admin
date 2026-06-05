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

-- ================================================
-- SEED DATA: store_display_items
-- ================================================

insert into public.store_display_items (id, num, name, category, reference, note, files)
values
  ('D1', 1, 'CCTV Monitoring', 'Security', null, null, '[{"path":"/store-display/D.1 Cctv Poster.webp","type":"image"}]'::jsonb),
  ('D2', 2, 'Insurance Poster', 'Legal', 'Ref A.3', null, '[]'::jsonb),
  ('D3', 3, 'Council Star Rating Sticker', 'Legal', 'Ref A.2a', null, '[]'::jsonb),
  ('D4', 4, 'Fire Exit Signage (a, b, c) × 3', 'Fire Safety', null, null, '[{"label":"Right","path":"/store-display/D.4a FireExit right.jpeg","type":"image"},{"label":"Left","path":"/store-display/D.4b FireExit left.jpeg","type":"image"},{"label":"Up","path":"/store-display/D.4c FireExit up.jpeg","type":"image"}]'::jsonb),
  ('D5', 5, 'Keep Clear Sign', 'Safety', null, null, '[{"path":"/store-display/D.5 KeepClear.jpg","type":"image"}]'::jsonb),
  ('D6', 6, 'Staff Certificate (Food & Hygiene)', 'Food Safety', null, null, '[{"path":"/store-display/D.6 StaffPoster(F&H).png","type":"image"}]'::jsonb),
  ('D7', 7, 'Health and Safety Poster (Government)', 'Legal', null, null, '[{"path":"/store-display/D.7 Health and Safety Poster.jpg","type":"image"}]'::jsonb),
  ('D8', 8, 'Staff Contact Poster', 'Staff', null, null, '[{"path":"/store-display/D.8 Emergency Contact List.docx","type":"doc"}]'::jsonb),
  ('D9', 9, 'First Aid Poster', 'Safety', null, null, '[{"path":"/store-display/D.9 First_Aid1.jpg","type":"image"},{"label":"Template","path":"/store-display/FirstAidPoster.docx","type":"doc"}]'::jsonb),
  ('D10', 10, 'Allergy Poster', 'Food Safety', null, null, '[{"path":"/store-display/D.10 Allegy display.JPG","type":"image"}]'::jsonb),
  ('D11', 11, 'Staff Hygiene Rules — Personal Hygiene', 'Food Safety', null, null, '[{"path":"/store-display/D.11 Personal_Hygiene.jpg","type":"image"}]'::jsonb),
  ('D12', 12, 'Fire Safety Instruction', 'Fire Safety', 'Ref E.a.3a', null, '[{"path":"/store-display/EmergencyInstructions.docx","type":"doc"}]'::jsonb),
  ('D13', 13, 'Fire Evacuation Exit Plan Drawing', 'Fire Safety', 'Ref E.a.3b', null, '[]'::jsonb),
  ('D14', 14, 'No Smoking', 'Legal', null, null, '[{"path":"/store-display/D.14 NoSmoking.gif","type":"image"}]'::jsonb),
  ('D15', 15, 'Key to Safer Food Poster', 'Food Safety', null, null, '[{"path":"/store-display/D.15 key to safer food.jpg","type":"image"}]'::jsonb),
  ('D16', 16, 'Dangerous Machine Poster', 'Safety', null, null, '[{"path":"/store-display/D.16 Dangerous machine.jpg","type":"image"}]'::jsonb),
  ('D17', 17, 'Food Prep and Storage Poster', 'Food Safety', null, null, '[{"path":"/store-display/D.17 food preparation and storage.jpg","type":"image"}]'::jsonb),
  ('D18', 18, 'Refrigerator Rule', 'Food Safety', null, null, '[{"path":"/store-display/D.18 RefregRules.png","type":"image"}]'::jsonb),
  ('D19', 19, 'Food Production Area Poster', 'Food Safety', null, null, '[{"path":"/store-display/D.19 food production area.jpg","type":"image"}]'::jsonb),
  ('D20', 20, 'Food Preparation Area', 'Food Safety', null, null, '[{"path":"/store-display/D.20 FoodPrepArea.png","type":"image"}]'::jsonb),
  ('D21', 21, 'Hand Wash Poster', 'Hygiene', null, null, '[{"path":"/store-display/D.21 Handwashing_poster.png","type":"image"}]'::jsonb),
  ('D22', 22, 'Chopping Board Colours', 'Food Safety', null, null, '[{"path":"/store-display/D.22 ChoppingBoards.png","type":"image"}]'::jsonb),
  ('D23', 23, 'No Outside Food / Drinks', 'Food Safety', null, null, '[{"path":"/store-display/D.23 No_OutsideFood.png","type":"image"}]'::jsonb),
  ('D24', 24, 'Safer Use of Knives', 'Safety', null, null, '[{"path":"/store-display/D.24 Knives.png","type":"image"}]'::jsonb),
  ('D25', 25, 'Cross Contamination Poster', 'Food Safety', null, null, '[{"path":"/store-display/D.25 Cross_Contamination.png","type":"image"}]'::jsonb),
  ('D26', 26, 'Staff Beyond This Point — No Customers', 'Staff', null, null, '[{"path":"/store-display/D.26 StaffOnly.png","type":"image"}]'::jsonb),
  ('D27', 27, 'Anti-Bullying Poster', 'Staff', null, null, '[{"path":"/store-display/D.27 Anti - Bullying.png","type":"image"}]'::jsonb),
  ('D28', 28, 'All Food Must Be Covered', 'Food Safety', null, null, '[{"path":"/store-display/D.28 all food must be covered.docx","type":"doc"}]'::jsonb),
  ('D29', 29, 'Allergy Poster Notice', 'Food Safety', null, null, '[{"path":"/store-display/D.29 allergen-signage.pdf","type":"pdf"}]'::jsonb),
  ('D30', 30, 'Staff Toilet Notice', 'Hygiene', null, null, '[{"path":"/store-display/D.30 staff toilet message.docx","type":"doc"}]'::jsonb),
  ('D31', 31, 'No Food from Outside for Customer', 'Food Safety', null, null, '[{"path":"/store-display/D.31.  No Food from Outside for Customer.docx","type":"doc"}]'::jsonb),
  ('D32', 32, 'Food Safety Checklist', 'Food Safety', null, null, '[{"path":"/store-display/D.32 food safety checklist.jpg","type":"image"}]'::jsonb),
  ('D33', 33, 'Keep Food Safe Hygiene', 'Food Safety', null, null, '[{"path":"/store-display/D.33 keep food safe hydgine.jpg","type":"image"}]'::jsonb),
  ('D34', 34, 'Delivery Driver Windscreen Display Notice', 'Operations', null, null, '[{"path":"/store-display/D.34 delivery parking windscreen notice for vehicle.docx","type":"doc"}]'::jsonb),
  ('D35', 35, 'Food and Hygiene Checklist', 'Food Safety', null, null, '[{"path":"/store-display/D.35 Food and Hygiene check list.docx","type":"doc"}]'::jsonb),
  ('D36', 36, 'Drink Prep Display', 'Operations', null, null, '[{"path":"/store-display/D.36 Drink Prep.docx","type":"doc"}]'::jsonb),
  ('D37', 37, 'Paperwork Checklist', 'Operations', null, 'Keep in the black folder', '[]'::jsonb),
  ('D38', 38, 'Opening and Closing Daily', 'Operations', 'Ref CB.9', null, '[]'::jsonb),
  ('D39', 39, 'Weekly Task for Front Staff', 'Staff', 'Ref CB.10', null, '[]'::jsonb),
  ('D40', 40, 'Monthly & Yearly Front Staff Cleaning', 'Cleaning', 'Ref CB.11', null, '[]'::jsonb),
  ('D41', 41, 'Weekly Task for Kitchen Staff', 'Cleaning', 'Ref CC.4', null, '[]'::jsonb),
  ('D42', 42, 'Monthly & Yearly Kitchen Staff Cleaning', 'Cleaning', 'Ref CC.5', null, '[]'::jsonb),
  ('D43', 43, 'Health and Safety Statement', 'Legal', 'Ref E.a.1', null, '[{"path":"/store-display/H&S-Stmt.doc","type":"doc"}]'::jsonb),
  ('D44', 44, 'Equal Diversity Policy Statement', 'Legal', 'Ref E.a.5', null, '[{"path":"/store-display/Equal opportunity and diversity statement.doc","type":"doc"}]'::jsonb)
on conflict (id) do nothing;

