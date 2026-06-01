export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type UserRole = "admin" | "manager" | "staff"
export type SendVia = "email" | "whatsapp"
export type OrderStatus = "pending" | "sent" | "received"
export type FormStatus = "not_started" | "in_progress" | "completed" | "signed"
export type ComplianceStatus = "compliant" | "due_soon" | "overdue"

export interface Database {
  public: {
    Tables: {
      branches: {
        Row: Branch
        Insert: Omit<Branch, "id" | "created_at">
        Update: Partial<Omit<Branch, "id" | "created_at">>
      }
      users: {
        Row: UserProfile
        Insert: Omit<UserProfile, "created_at">
        Update: Partial<Omit<UserProfile, "id" | "created_at">>
      }
      documents: {
        Row: Document
        Insert: Omit<Document, "id" | "created_at">
        Update: Partial<Omit<Document, "id" | "created_at">>
      }
      compliance_items: {
        Row: ComplianceItem
        Insert: Omit<ComplianceItem, "id">
        Update: Partial<Omit<ComplianceItem, "id">>
      }
      log_entries: {
        Row: LogEntry
        Insert: Omit<LogEntry, "id">
        Update: Partial<Omit<LogEntry, "id">>
      }
      stock_orders: {
        Row: StockOrder
        Insert: Omit<StockOrder, "id">
        Update: Partial<Omit<StockOrder, "id">>
      }
      staff_profiles: {
        Row: StaffProfile
        Insert: Omit<StaffProfile, "id">
        Update: Partial<Omit<StaffProfile, "id">>
      }
      hr_forms: {
        Row: HrForm
        Insert: Omit<HrForm, "id">
        Update: Partial<Omit<HrForm, "id">>
      }
      training_modules: {
        Row: TrainingModule
        Insert: Omit<TrainingModule, "id">
        Update: Partial<Omit<TrainingModule, "id">>
      }
      training_completions: {
        Row: TrainingCompletion
        Insert: Omit<TrainingCompletion, "id">
        Update: Partial<Omit<TrainingCompletion, "id">>
      }
      visitor_logs: {
        Row: VisitorLog
        Insert: Omit<VisitorLog, "id">
        Update: Partial<Omit<VisitorLog, "id">>
      }
      notifications: {
        Row: Notification
        Insert: Omit<Notification, "id" | "created_at">
        Update: Partial<Omit<Notification, "id" | "created_at">>
      }
      store_display_items: {
        Row: StoreDisplayItem
        Insert: Omit<StoreDisplayItem, "id">
        Update: Partial<Omit<StoreDisplayItem, "id">>
      }
      store_display_checks: {
        Row: StoreDisplayCheck
        Insert: Omit<StoreDisplayCheck, "id" | "created_at">
        Update: Partial<Omit<StoreDisplayCheck, "id" | "created_at">>
      }
    }
  }
}

export interface Branch {
  id: string
  name: string
  address: string
  phone: string
  created_at: string
}

export interface UserProfile {
  id: string
  name: string
  email: string
  role: UserRole
  branch_id: string | null
  created_at: string
}

export interface Document {
  id: string
  branch_id: string
  title: string
  category: string
  file_url: string
  expiry_date: string | null
  uploaded_by: string
  created_at: string
  branches?: Branch
  users?: UserProfile
}

export interface ComplianceItem {
  id: string
  branch_id: string
  document_id: string | null
  status: ComplianceStatus
  last_reviewed: string | null
  next_review: string | null
  notes: string | null
  documents?: Document
  branches?: Branch
}

export interface LogEntry {
  id: string
  branch_id: string
  form_type: string
  submitted_by: string
  data: Json
  submitted_at: string
  branches?: Branch
  users?: UserProfile
}

export interface StockOrderItem {
  name: string
  quantity: string
  unit?: string
}

export interface StockOrder {
  id: string
  branch_id: string
  supplier_name: string
  supplier_email?: string
  supplier_phone?: string
  items: StockOrderItem[]
  frequency: string
  last_ordered: string | null
  next_due: string | null
  send_via: SendVia
  status: OrderStatus
  branches?: Branch
}

export interface StaffProfile {
  id: string
  user_id: string
  branch_id: string
  role_title: string
  contract_type: string
  start_date: string
  documents: Json
  users?: UserProfile
  branches?: Branch
}

export interface HrForm {
  id: string
  staff_id: string
  form_name: string
  form_data: Json
  signed: boolean
  submitted_at: string | null
  status: FormStatus
  staff_profiles?: StaffProfile
}

export interface TrainingModule {
  id: string
  title: string
  role_target: string
  video_url: string | null
  description: string | null
}

export interface TrainingCompletion {
  id: string
  staff_id: string
  module_id: string
  completed_at: string | null
  acknowledged: boolean
  staff_profiles?: StaffProfile
  training_modules?: TrainingModule
}

export interface VisitorLog {
  id: string
  branch_id: string
  visitor_name: string
  purpose: string
  company?: string | null
  host_staff?: string | null
  time_in: string
  time_out: string | null
  document_url: string | null
  logged_by: string
  branches?: Branch
  users?: UserProfile
}

export interface Notification {
  id: string
  user_id: string
  branch_id: string | null
  type: string
  message: string
  is_read: boolean
  created_at: string
}

export interface StoreDisplayItem {
  id: string
  name: string
  description: string | null
  category: string
  required: boolean
}

export interface StoreDisplayCheck {
  id: string
  branch_id: string
  item_id: string
  status: "displayed" | "missing" | "needs_replacing"
  photo_url: string | null
  checked_by: string
  checked_at: string
  notes: string | null
  month_year: string
  manager_signature: string | null
  created_at: string
  store_display_items?: StoreDisplayItem
  branches?: Branch
}
