-- ============================================================
-- RANNA ADMIN — Full Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- BRANCHES
-- ============================================================
CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- USERS (extends Supabase auth.users)
-- ============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'staff')),
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DOCUMENTS
-- ============================================================
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  file_url TEXT NOT NULL,
  expiry_date DATE,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- COMPLIANCE ITEMS
-- ============================================================
CREATE TABLE compliance_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'compliant' CHECK (status IN ('compliant', 'due_soon', 'overdue')),
  last_reviewed DATE,
  next_review DATE,
  notes TEXT
);

-- ============================================================
-- LOG ENTRIES
-- ============================================================
CREATE TABLE log_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  form_type TEXT NOT NULL,
  submitted_by UUID NOT NULL REFERENCES users(id),
  data JSONB NOT NULL DEFAULT '{}',
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- STOCK ORDERS
-- ============================================================
CREATE TABLE stock_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  supplier_name TEXT NOT NULL,
  supplier_email TEXT,
  supplier_phone TEXT,
  items JSONB NOT NULL DEFAULT '[]',
  frequency TEXT NOT NULL,
  last_ordered TIMESTAMPTZ,
  next_due DATE,
  send_via TEXT NOT NULL DEFAULT 'email' CHECK (send_via IN ('email', 'whatsapp')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'received'))
);

-- ============================================================
-- STAFF PROFILES
-- ============================================================
CREATE TABLE staff_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  role_title TEXT NOT NULL,
  contract_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  documents JSONB NOT NULL DEFAULT '{}'
);

-- ============================================================
-- HR FORMS
-- ============================================================
CREATE TABLE hr_forms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id UUID NOT NULL REFERENCES staff_profiles(id) ON DELETE CASCADE,
  form_name TEXT NOT NULL,
  form_data JSONB NOT NULL DEFAULT '{}',
  signed BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'signed'))
);

-- ============================================================
-- TRAINING MODULES
-- ============================================================
CREATE TABLE training_modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  role_target TEXT NOT NULL,
  video_url TEXT,
  description TEXT
);

-- ============================================================
-- TRAINING COMPLETIONS
-- ============================================================
CREATE TABLE training_completions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id UUID NOT NULL REFERENCES staff_profiles(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES training_modules(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ,
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(staff_id, module_id)
);

-- ============================================================
-- VISITOR LOGS
-- ============================================================
CREATE TABLE visitor_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  visitor_name TEXT NOT NULL,
  company TEXT,
  purpose TEXT NOT NULL,
  host_staff TEXT,
  time_in TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  time_out TIMESTAMPTZ,
  document_url TEXT,
  logged_by UUID NOT NULL REFERENCES users(id)
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- STORE DISPLAY ITEMS (master list of required posters)
-- ============================================================
CREATE TABLE store_display_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE
);

-- ============================================================
-- STORE DISPLAY CHECKS
-- ============================================================
CREATE TABLE store_display_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES store_display_items(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('displayed', 'missing', 'needs_replacing')),
  photo_url TEXT,
  checked_by UUID NOT NULL REFERENCES users(id),
  checked_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  month_year TEXT NOT NULL,
  manager_signature TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_documents_branch ON documents(branch_id);
CREATE INDEX idx_documents_expiry ON documents(expiry_date);
CREATE INDEX idx_log_entries_branch ON log_entries(branch_id);
CREATE INDEX idx_log_entries_submitted_at ON log_entries(submitted_at);
CREATE INDEX idx_stock_orders_branch ON stock_orders(branch_id);
CREATE INDEX idx_stock_orders_next_due ON stock_orders(next_due);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read);
CREATE INDEX idx_training_completions_staff ON training_completions(staff_id);
CREATE INDEX idx_visitor_logs_branch ON visitor_logs(branch_id);
CREATE INDEX idx_store_display_checks_branch ON store_display_checks(branch_id, month_year);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE log_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_display_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_display_checks ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role and branch
CREATE OR REPLACE FUNCTION get_my_role() RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_my_branch_id() RETURNS UUID AS $$
  SELECT branch_id FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- BRANCHES policies
CREATE POLICY "Admins see all branches" ON branches FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Managers/Staff see own branch" ON branches FOR SELECT USING (id = get_my_branch_id());
CREATE POLICY "Admins manage branches" ON branches FOR ALL USING (get_my_role() = 'admin');

-- USERS policies
CREATE POLICY "Admins see all users" ON users FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Managers see branch users" ON users FOR SELECT USING (
  get_my_role() = 'manager' AND branch_id = get_my_branch_id()
);
CREATE POLICY "Users see themselves" ON users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Admins manage users" ON users FOR ALL USING (get_my_role() = 'admin');
CREATE POLICY "User can update own profile" ON users FOR UPDATE USING (id = auth.uid());

-- DOCUMENTS policies
CREATE POLICY "Admins see all documents" ON documents FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch documents" ON documents FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Managers/Admins insert documents" ON documents FOR INSERT WITH CHECK (
  get_my_role() IN ('admin', 'manager') AND branch_id = get_my_branch_id() OR get_my_role() = 'admin'
);
CREATE POLICY "Managers/Admins update documents" ON documents FOR UPDATE USING (
  get_my_role() IN ('admin', 'manager')
);
CREATE POLICY "Admins delete documents" ON documents FOR DELETE USING (get_my_role() = 'admin');

-- COMPLIANCE policies
CREATE POLICY "Admins see all compliance" ON compliance_items FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch compliance" ON compliance_items FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Managers/Admins manage compliance" ON compliance_items FOR ALL USING (
  get_my_role() IN ('admin', 'manager')
);

-- LOG ENTRIES policies
CREATE POLICY "Admins see all logs" ON log_entries FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch logs" ON log_entries FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Staff insert logs" ON log_entries FOR INSERT WITH CHECK (
  branch_id = get_my_branch_id()
);

-- STOCK ORDERS policies
CREATE POLICY "Admins see all orders" ON stock_orders FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch orders" ON stock_orders FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Managers/Admins manage orders" ON stock_orders FOR ALL USING (
  get_my_role() IN ('admin', 'manager')
);
CREATE POLICY "Staff update order status" ON stock_orders FOR UPDATE USING (
  branch_id = get_my_branch_id()
);

-- STAFF PROFILES policies
CREATE POLICY "Admins see all staff" ON staff_profiles FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch staff" ON staff_profiles FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Managers/Admins manage staff" ON staff_profiles FOR ALL USING (
  get_my_role() IN ('admin', 'manager')
);

-- HR FORMS policies
CREATE POLICY "Admins see all hr forms" ON hr_forms FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Managers see branch hr forms" ON hr_forms FOR SELECT USING (
  get_my_role() = 'manager' AND EXISTS (
    SELECT 1 FROM staff_profiles sp WHERE sp.id = hr_forms.staff_id AND sp.branch_id = get_my_branch_id()
  )
);
CREATE POLICY "Staff see own hr forms" ON hr_forms FOR SELECT USING (
  EXISTS (SELECT 1 FROM staff_profiles sp WHERE sp.id = hr_forms.staff_id AND sp.user_id = auth.uid())
);
CREATE POLICY "Managers/Admins manage hr forms" ON hr_forms FOR ALL USING (
  get_my_role() IN ('admin', 'manager')
);

-- TRAINING MODULES policies (public read)
CREATE POLICY "All authenticated users see modules" ON training_modules FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins manage modules" ON training_modules FOR ALL USING (get_my_role() = 'admin');

-- TRAINING COMPLETIONS policies
CREATE POLICY "Admins see all completions" ON training_completions FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Managers see branch completions" ON training_completions FOR SELECT USING (
  get_my_role() = 'manager' AND EXISTS (
    SELECT 1 FROM staff_profiles sp WHERE sp.id = training_completions.staff_id AND sp.branch_id = get_my_branch_id()
  )
);
CREATE POLICY "Staff see own completions" ON training_completions FOR SELECT USING (
  EXISTS (SELECT 1 FROM staff_profiles sp WHERE sp.id = training_completions.staff_id AND sp.user_id = auth.uid())
);
CREATE POLICY "Staff update own completions" ON training_completions FOR ALL USING (
  EXISTS (SELECT 1 FROM staff_profiles sp WHERE sp.id = training_completions.staff_id AND sp.user_id = auth.uid())
);

-- VISITOR LOGS policies
CREATE POLICY "Admins see all visitor logs" ON visitor_logs FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch visitor logs" ON visitor_logs FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Staff insert visitor logs" ON visitor_logs FOR INSERT WITH CHECK (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Managers/Admins manage visitor logs" ON visitor_logs FOR ALL USING (
  get_my_role() IN ('admin', 'manager')
);

-- NOTIFICATIONS policies
CREATE POLICY "Users see own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Service role inserts notifications" ON notifications FOR INSERT WITH CHECK (TRUE);

-- STORE DISPLAY policies
CREATE POLICY "All authenticated see display items" ON store_display_items FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins manage display items" ON store_display_items FOR ALL USING (get_my_role() = 'admin');
CREATE POLICY "Admins see all display checks" ON store_display_checks FOR SELECT USING (get_my_role() = 'admin');
CREATE POLICY "Branch users see branch display checks" ON store_display_checks FOR SELECT USING (
  branch_id = get_my_branch_id()
);
CREATE POLICY "Managers/Admins manage display checks" ON store_display_checks FOR ALL USING (
  get_my_role() IN ('admin', 'manager')
);

-- ============================================================
-- STORAGE BUCKETS (run in Supabase Dashboard)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('staff-documents', 'staff-documents', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('visitor-docs', 'visitor-docs', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('store-display-photos', 'store-display-photos', false);

-- Storage policies (execute in Supabase SQL editor):
-- CREATE POLICY "Authenticated users can upload documents" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid() IS NOT NULL);
-- CREATE POLICY "Authenticated users can read documents" ON storage.objects FOR SELECT USING (bucket_id = 'documents' AND auth.uid() IS NOT NULL);
