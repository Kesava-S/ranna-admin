-- HR & People Module — Supabase Migration
-- Run this in Supabase Dashboard → SQL Editor

-- 1. Extend profiles with HR fields
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS emergency_contact_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS emergency_contact_phone text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS ni_number text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_type text DEFAULT 'Full-Time';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS date_of_birth date;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS nationality text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS right_to_work_status text DEFAULT 'Not Checked';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS notes text;

-- 2. Recruitment table
CREATE TABLE IF NOT EXISTS hr_recruitment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_title text NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('Job Advertisement', 'Job Description', 'Interview Questions', 'Offer Letter', 'Job Application Form')),
  file_url text,
  file_key text,
  status text NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Active', 'Archived')),
  notes text,
  branch text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE hr_recruitment ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hr_recruitment_admin_all" ON hr_recruitment FOR ALL USING (true);

-- 3. Onboarding steps
CREATE TABLE IF NOT EXISTS hr_onboarding_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  step_name text NOT NULL,
  step_category text NOT NULL DEFAULT 'General',
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  completed_by uuid REFERENCES auth.users(id),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE hr_onboarding_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hr_onboarding_admin_all" ON hr_onboarding_steps FOR ALL USING (true);

-- 4. Disciplinary & HR Cases
CREATE TABLE IF NOT EXISTS hr_disciplinary_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  case_type text NOT NULL CHECK (case_type IN ('Disciplinary', 'Grievance', 'Investigation', 'Performance', 'Other')),
  subject text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Under Investigation', 'Hearing Scheduled', 'Warning Issued', 'Resolved', 'Dismissed', 'Appeal')),
  severity text DEFAULT 'Low' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
  outcome text,
  opened_by uuid REFERENCES auth.users(id),
  assigned_to uuid REFERENCES auth.users(id),
  opened_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE hr_disciplinary_cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hr_disciplinary_admin_all" ON hr_disciplinary_cases FOR ALL USING (true);

-- 5. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_hr_recruitment_document_type ON hr_recruitment(document_type);
CREATE INDEX IF NOT EXISTS idx_hr_recruitment_job_title ON hr_recruitment(job_title);
CREATE INDEX IF NOT EXISTS idx_hr_onboarding_user_id ON hr_onboarding_steps(user_id);
CREATE INDEX IF NOT EXISTS idx_hr_disciplinary_user_id ON hr_disciplinary_cases(user_id);
CREATE INDEX IF NOT EXISTS idx_hr_disciplinary_status ON hr_disciplinary_cases(status);
