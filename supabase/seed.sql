-- ============================================================
-- RANNA ADMIN — Seed Data
-- ============================================================
-- NOTE: Auth users must be created first via Supabase Dashboard or Auth API.
-- Replace the UUIDs below with actual auth.uid() values after creating users.

-- ============================================================
-- BRANCHES
-- ============================================================
INSERT INTO branches (id, name, address, phone) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Ranna Shoreditch', '42 Curtain Road, London EC2A 3NH', '+44 20 7739 0001'),
  ('b1000000-0000-0000-0000-000000000002', 'Ranna Brixton', '18 Atlantic Road, London SW9 8HY', '+44 20 7274 0002'),
  ('b1000000-0000-0000-0000-000000000003', 'Ranna Hackney', '95 Mare Street, London E8 4RG', '+44 20 8985 0003'),
  ('b1000000-0000-0000-0000-000000000004', 'Ranna Camden', '67 Chalk Farm Road, London NW1 8AN', '+44 20 7482 0004'),
  ('b1000000-0000-0000-0000-000000000005', 'Ranna Peckham', '134 Rye Lane, London SE15 4RZ', '+44 20 7639 0005');

-- ============================================================
-- USERS (after creating auth users, insert here)
-- Replace UUIDs with real auth.users.id values
-- ============================================================
-- Example: Admin user
-- INSERT INTO users (id, name, email, role, branch_id) VALUES
--   ('auth-admin-uuid-here', 'Alex Admin', 'admin@ranna.co.uk', 'admin', NULL);

-- Example: Manager user
-- INSERT INTO users (id, name, email, role, branch_id) VALUES
--   ('auth-manager-uuid-here', 'Maya Manager', 'manager@ranna.co.uk', 'manager', 'b1000000-0000-0000-0000-000000000001');

-- Example: Staff user
-- INSERT INTO users (id, name, email, role, branch_id) VALUES
--   ('auth-staff-uuid-here', 'Sam Staff', 'staff@ranna.co.uk', 'staff', 'b1000000-0000-0000-0000-000000000001');

-- ============================================================
-- STORE DISPLAY ITEMS (master list — 30+ required items)
-- ============================================================
INSERT INTO store_display_items (id, name, description, category, required) VALUES
  (uuid_generate_v4(), 'Food Hygiene Rating Certificate', 'Must be displayed at entrance', 'Food Safety', true),
  (uuid_generate_v4(), 'Food Allergen Information', 'Full allergen menu or board', 'Food Safety', true),
  (uuid_generate_v4(), 'Hand Washing Procedure Poster', 'Near every sink', 'Hygiene', true),
  (uuid_generate_v4(), 'Fire Exit Sign', 'Above all exit doors', 'Fire Safety', true),
  (uuid_generate_v4(), 'Fire Assembly Point Sign', 'At assembly point location', 'Fire Safety', true),
  (uuid_generate_v4(), 'Fire Extinguisher Location Sign', 'Near extinguisher', 'Fire Safety', true),
  (uuid_generate_v4(), 'First Aid Kit Location Sign', 'Near first aid kit', 'Health & Safety', true),
  (uuid_generate_v4(), 'CCTV Notice', 'Legal requirement if cameras present', 'Legal', true),
  (uuid_generate_v4(), 'No Smoking Sign', 'At entrance and inside', 'Legal', true),
  (uuid_generate_v4(), 'Licence / Permit to Trade', 'Alcohol or food premises licence', 'Legal', true),
  (uuid_generate_v4(), 'Electricity at Work Regulations Notice', 'Staff area', 'Health & Safety', true),
  (uuid_generate_v4(), 'Manual Handling Notice', 'Staff/kitchen area', 'Health & Safety', true),
  (uuid_generate_v4(), 'PPE Requirements Poster', 'Kitchen area', 'Health & Safety', true),
  (uuid_generate_v4(), 'Slips, Trips & Falls Awareness', 'Kitchen floor area', 'Health & Safety', true),
  (uuid_generate_v4(), 'Gas Safety Certificate (displayed)', 'Near gas equipment', 'Safety Certificates', true),
  (uuid_generate_v4(), 'Electrical Installation Certificate', 'Staff area', 'Safety Certificates', true),
  (uuid_generate_v4(), 'PAT Testing Log', 'Near electrical equipment', 'Safety Certificates', true),
  (uuid_generate_v4(), 'Emergency Procedures Notice', 'Staff area visible', 'Emergency', true),
  (uuid_generate_v4(), 'Emergency Contact Numbers', 'Kitchen/office area', 'Emergency', true),
  (uuid_generate_v4(), 'Allergen Cross-Contamination Warning', 'Kitchen area', 'Food Safety', true),
  (uuid_generate_v4(), 'Cleaning Schedule (current week)', 'Kitchen visible', 'Food Safety', true),
  (uuid_generate_v4(), 'Fridge Temperature Log (current month)', 'Near fridges', 'Food Safety', true),
  (uuid_generate_v4(), 'Opening Hours Sign', 'Window/door facing outward', 'Customer Info', true),
  (uuid_generate_v4(), 'Wi-Fi Password (if applicable)', 'Customer seating area', 'Customer Info', false),
  (uuid_generate_v4(), 'Feedback / Review Request Sign', 'Customer area', 'Customer Info', false),
  (uuid_generate_v4(), 'Privacy Policy Notice', 'Customer-facing area', 'Legal', true),
  (uuid_generate_v4(), 'Employers Liability Insurance Certificate', 'Staff area', 'Legal', true),
  (uuid_generate_v4(), 'Health & Safety Law Poster', 'Staff area (legal requirement)', 'Legal', true),
  (uuid_generate_v4(), 'Waste Disposal Procedure', 'Near waste area', 'Environmental', true),
  (uuid_generate_v4(), 'Recycling Guide', 'Near waste area', 'Environmental', false),
  (uuid_generate_v4(), 'Staff Rota (current week)', 'Staff area', 'Operations', false),
  (uuid_generate_v4(), 'Manager on Duty Sign/Board', 'Visible to staff', 'Operations', false);

-- ============================================================
-- TRAINING MODULES (sample)
-- ============================================================
INSERT INTO training_modules (id, title, role_target, video_url, description) VALUES
  (uuid_generate_v4(), 'Food Safety Level 2 Induction', 'All', NULL, 'Basic food hygiene and safety procedures required for all staff. Covers temperature control, personal hygiene, cross-contamination, and cleaning.'),
  (uuid_generate_v4(), 'Fire Safety & Evacuation', 'All', NULL, 'Fire prevention, extinguisher types, evacuation procedure, and assembly points for all Ranna branches.'),
  (uuid_generate_v4(), 'Manual Handling', 'All', NULL, 'Safe lifting techniques, moving equipment, and preventing injury in the restaurant environment.'),
  (uuid_generate_v4(), 'Allergen Awareness', 'Kitchen', NULL, 'Detailed allergen training including the 14 major allergens, cross-contamination prevention, and customer communication.'),
  (uuid_generate_v4(), 'Opening & Closing Procedures', 'Manager', NULL, 'Step-by-step opening and closing procedures including security, cash handling, and equipment checks.'),
  (uuid_generate_v4(), 'Customer Service Standards', 'Front', NULL, 'Ranna service standards, complaint handling, and creating a welcoming customer experience.'),
  (uuid_generate_v4(), 'HACCP Principles', 'Kitchen', NULL, 'Understanding Hazard Analysis Critical Control Points for kitchen staff. Temperature monitoring, record keeping, and corrective actions.'),
  (uuid_generate_v4(), 'Cash Handling & Till Operations', 'Front', NULL, 'Correct cash handling procedures, till operations, and end-of-day reconciliation.'),
  (uuid_generate_v4(), 'Delivery Driver Safety', 'Driver', NULL, 'Road safety, vehicle checks, food temperature maintenance during delivery, and customer interaction.'),
  (uuid_generate_v4(), 'Manager Leadership & Compliance', 'Manager', NULL, 'People management, compliance responsibilities, disciplinary procedures, and operational oversight.');
