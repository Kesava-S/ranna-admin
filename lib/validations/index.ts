import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const documentUploadSchema = z.object({
  title: z.string().min(1, "Document title is required").max(200),
  category: z.string().min(1, "Category is required"),
  branch_id: z.string().uuid("Please select a branch"),
  expiry_date: z.string().optional().nullable(),
})

export const complianceUpdateSchema = z.object({
  status: z.enum(["compliant", "due_soon", "overdue"]),
  last_reviewed: z.string().optional(),
  next_review: z.string().optional(),
  notes: z.string().max(500).optional(),
})

export const logEntrySchema = z.object({
  form_type: z.string().min(1, "Form type is required"),
  branch_id: z.string().uuid(),
  data: z.record(z.string(), z.unknown()),
})

export const stockOrderSchema = z.object({
  supplier_name: z.string().min(1, "Supplier name is required"),
  supplier_email: z.string().email().optional().or(z.literal("")),
  supplier_phone: z.string().optional(),
  items: z.array(z.object({
    name: z.string().min(1),
    quantity: z.string().min(1),
    unit: z.string().optional(),
  })).min(1, "At least one item is required"),
  frequency: z.string().min(1, "Frequency is required"),
  next_due: z.string().optional(),
  send_via: z.enum(["email", "whatsapp"]),
  branch_id: z.string().uuid(),
})

export const staffProfileSchema = z.object({
  user_id: z.string().uuid("Please select a user"),
  branch_id: z.string().uuid("Please select a branch"),
  role_title: z.string().min(1, "Role title is required"),
  contract_type: z.string().min(1, "Contract type is required"),
  start_date: z.string().min(1, "Start date is required"),
})

export const visitorLogSchema = z.object({
  visitor_name: z.string().min(1, "Visitor name is required"),
  company: z.string().optional(),
  purpose: z.string().min(1, "Purpose is required"),
  host_staff: z.string().optional(),
  time_in: z.string().min(1, "Time in is required"),
  branch_id: z.string().uuid(),
})

export const hrFormSchema = z.object({
  staff_id: z.string().uuid(),
  form_name: z.string().min(1),
  form_data: z.record(z.string(), z.unknown()),
  status: z.enum(["not_started", "in_progress", "completed", "signed"]).default("in_progress"),
})

export type LoginSchema = z.infer<typeof loginSchema>
export type DocumentUploadSchema = z.infer<typeof documentUploadSchema>
export type StockOrderSchema = z.infer<typeof stockOrderSchema>
export type StaffProfileSchema = z.infer<typeof staffProfileSchema>
export type VisitorLogSchema = z.infer<typeof visitorLogSchema>
