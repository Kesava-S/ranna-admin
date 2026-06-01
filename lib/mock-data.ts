// Set to false to restore real Supabase connection
export const USE_MOCK = true

export const MOCK_USER = {
  id: "mock-admin-001",
  name: "Alex Admin",
  email: "admin@ranna.co.uk",
  role: "admin" as const,
  branch_id: null,
  created_at: "2024-01-01T00:00:00Z",
}

export const MOCK_BRANCHES = [
  { id: "b1", name: "Ranna Shoreditch", address: "42 Curtain Road, London EC2A 3NH", phone: "+44 20 7739 0001", created_at: "2024-01-01T00:00:00Z" },
  { id: "b2", name: "Ranna Brixton",    address: "18 Atlantic Road, London SW9 8HY",  phone: "+44 20 7274 0002", created_at: "2024-01-01T00:00:00Z" },
  { id: "b3", name: "Ranna Hackney",    address: "95 Mare Street, London E8 4RG",     phone: "+44 20 8985 0003", created_at: "2024-01-01T00:00:00Z" },
  { id: "b4", name: "Ranna Camden",     address: "67 Chalk Farm Road, London NW1 8AN",phone: "+44 20 7482 0004", created_at: "2024-01-01T00:00:00Z" },
  { id: "b5", name: "Ranna Peckham",    address: "134 Rye Lane, London SE15 4RZ",     phone: "+44 20 7639 0005", created_at: "2024-01-01T00:00:00Z" },
]

export const MOCK_DOCUMENTS = [
  { id: "d1", branch_id: "b1", title: "Food Hygiene Certificate", category: "Food Safety", file_url: "#", expiry_date: "2025-08-15", uploaded_by: "mock-admin-001", created_at: "2024-06-01T10:00:00Z", branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "d2", branch_id: "b1", title: "Public Liability Insurance", category: "Insurance", file_url: "#", expiry_date: "2025-07-01", uploaded_by: "mock-admin-001", created_at: "2024-05-10T09:00:00Z", branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "d3", branch_id: "b2", title: "Fire Safety Certificate", category: "Fire Safety", file_url: "#", expiry_date: "2026-03-20", uploaded_by: "mock-admin-001", created_at: "2024-04-01T11:00:00Z", branches: { name: "Ranna Brixton" }, users: { name: "Alex Admin" } },
  { id: "d4", branch_id: "b3", title: "Premises Licence", category: "Legal", file_url: "#", expiry_date: "2024-12-31", uploaded_by: "mock-admin-001", created_at: "2024-01-15T08:00:00Z", branches: { name: "Ranna Hackney" }, users: { name: "Alex Admin" } },
  { id: "d5", branch_id: "b4", title: "Gas Safety Certificate", category: "Health & Safety", file_url: "#", expiry_date: "2025-06-10", uploaded_by: "mock-admin-001", created_at: "2024-06-10T14:00:00Z", branches: { name: "Ranna Camden" }, users: { name: "Alex Admin" } },
  { id: "d6", branch_id: "b5", title: "Employer Liability Insurance", category: "Insurance", file_url: "#", expiry_date: "2025-09-30", uploaded_by: "mock-admin-001", created_at: "2024-09-01T10:00:00Z", branches: { name: "Ranna Peckham" }, users: { name: "Alex Admin" } },
  { id: "d7", branch_id: "b2", title: "Electrical Safety Certificate", category: "Health & Safety", file_url: "#", expiry_date: "2025-06-25", uploaded_by: "mock-admin-001", created_at: "2024-06-25T09:00:00Z", branches: { name: "Ranna Brixton" }, users: { name: "Alex Admin" } },
  { id: "d8", branch_id: "b1", title: "Staff Handbook v3", category: "HR", file_url: "#", expiry_date: null, uploaded_by: "mock-admin-001", created_at: "2024-03-01T09:00:00Z", branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
]

export const MOCK_COMPLIANCE = [
  { id: "c1", branch_id: "b1", document_id: "d1", status: "due_soon" as const,  last_reviewed: "2024-12-01", next_review: "2025-07-15", notes: "Renewal application submitted", documents: { title: "Food Hygiene Certificate", category: "Food Safety", expiry_date: "2025-07-15" }, branches: { name: "Ranna Shoreditch" } },
  { id: "c2", branch_id: "b1", document_id: "d2", status: "overdue" as const,   last_reviewed: "2024-05-01", next_review: "2025-06-01", notes: null, documents: { title: "Public Liability Insurance", category: "Insurance", expiry_date: "2025-06-01" }, branches: { name: "Ranna Shoreditch" } },
  { id: "c3", branch_id: "b2", document_id: "d3", status: "compliant" as const, last_reviewed: "2025-01-10", next_review: "2026-01-10", notes: "All checks passed", documents: { title: "Fire Safety Certificate", category: "Fire Safety", expiry_date: "2026-03-20" }, branches: { name: "Ranna Brixton" } },
  { id: "c4", branch_id: "b3", document_id: "d4", status: "overdue" as const,   last_reviewed: "2024-01-01", next_review: "2024-12-31", notes: "Renewal in progress with council", documents: { title: "Premises Licence", category: "Legal", expiry_date: "2024-12-31" }, branches: { name: "Ranna Hackney" } },
  { id: "c5", branch_id: "b4", document_id: "d5", status: "due_soon" as const,  last_reviewed: "2024-06-10", next_review: "2025-06-10", notes: null, documents: { title: "Gas Safety Certificate", category: "Health & Safety", expiry_date: "2025-06-10" }, branches: { name: "Ranna Camden" } },
  { id: "c6", branch_id: "b5", document_id: "d6", status: "compliant" as const, last_reviewed: "2025-02-01", next_review: "2025-09-30", notes: null, documents: { title: "Employer Liability Insurance", category: "Insurance", expiry_date: "2025-09-30" }, branches: { name: "Ranna Peckham" } },
]

export const MOCK_LOGS = [
  { id: "l1", branch_id: "b1", form_type: "Fridge & Freezer Temperature Log", submitted_by: "mock-admin-001", data: { unit_name: "Main Fridge", temperature: "4", initials: "AA" }, submitted_at: new Date().toISOString(), branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "l2", branch_id: "b1", form_type: "Opening & Closing Checklist", submitted_by: "mock-admin-001", data: { type: "Opening", doors_secured: "Yes", alarm_checked: "Yes", fridges_temp: "Yes", cash_secured: "Yes", notes: "All clear" }, submitted_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "l3", branch_id: "b2", form_type: "Cooking Temp Log", submitted_by: "mock-admin-001", data: { dish: "Chicken Curry", temperature: "78", time: "12:30", initials: "MM" }, submitted_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), branches: { name: "Ranna Brixton" }, users: { name: "Maya Manager" } },
  { id: "l4", branch_id: "b3", form_type: "EOD Report", submitted_by: "mock-admin-001", data: { cash_till: "847.50", staff_on_shift: "4", issues: "Minor spillage near bar — cleaned immediately", manager_signoff: "SS" }, submitted_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(), branches: { name: "Ranna Hackney" }, users: { name: "Sam Staff" } },
  { id: "l5", branch_id: "b1", form_type: "Delivery Checklist", submitted_by: "mock-admin-001", data: { supplier: "London Fresh", items: "Vegetables, Dairy", temperature: "3", accepted: "Yes", initials: "AA" }, submitted_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "l6", branch_id: "b4", form_type: "Cleaning Log - Kitchen", submitted_by: "mock-admin-001", data: { area: "Grill station", frequency: "Daily", completed: "Yes", sanitiser: "Chemipro", initials: "JD" }, submitted_at: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), branches: { name: "Ranna Camden" }, users: { name: "Jamie Davis" } },
]

export const MOCK_ORDERS = [
  { id: "o1", branch_id: "b1", supplier_name: "London Fresh Supplies", supplier_email: "orders@londonfresh.co.uk", supplier_phone: "+447700900001", items: [{ name: "Mixed Salad Leaves", quantity: "5kg" }, { name: "Tomatoes", quantity: "10kg" }, { name: "Onions", quantity: "5kg" }], frequency: "Twice Weekly", last_ordered: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), next_due: new Date().toISOString().split("T")[0], send_via: "whatsapp" as const, status: "pending" as const, branches: { name: "Ranna Shoreditch" } },
  { id: "o2", branch_id: "b1", supplier_name: "Metro Wholesale Meats", supplier_email: "sales@metromeat.co.uk", supplier_phone: "+447700900002", items: [{ name: "Chicken Breast", quantity: "20kg" }, { name: "Lamb Shoulder", quantity: "10kg" }], frequency: "Weekly", last_ordered: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), next_due: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], send_via: "email" as const, status: "pending" as const, branches: { name: "Ranna Shoreditch" } },
  { id: "o3", branch_id: "b2", supplier_name: "Brixton Beverages Ltd", supplier_email: "info@brixtonbev.co.uk", supplier_phone: "+447700900003", items: [{ name: "Sparkling Water 500ml", quantity: "48 bottles" }, { name: "Still Water 500ml", quantity: "48 bottles" }, { name: "Fruit Juice Assorted", quantity: "24 cartons" }], frequency: "Weekly", last_ordered: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), next_due: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], send_via: "email" as const, status: "sent" as const, branches: { name: "Ranna Brixton" } },
  { id: "o4", branch_id: "b3", supplier_name: "CleanPro Supplies", supplier_email: "orders@cleanpro.co.uk", supplier_phone: "+447700900004", items: [{ name: "Dishwasher Tablets", quantity: "100 pack" }, { name: "Sanitiser Spray", quantity: "12 bottles" }, { name: "Blue Cloths", quantity: "50 pack" }], frequency: "Monthly", last_ordered: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), next_due: new Date().toISOString().split("T")[0], send_via: "whatsapp" as const, status: "pending" as const, branches: { name: "Ranna Hackney" } },
]

export const MOCK_STAFF = [
  { id: "sp1", user_id: "u2", branch_id: "b1", role_title: "Head Chef",        contract_type: "Full-Time",  start_date: "2022-03-01", documents: {}, users: { name: "Maya Manager", email: "maya@ranna.co.uk", role: "manager" }, branches: { name: "Ranna Shoreditch" } },
  { id: "sp2", user_id: "u3", branch_id: "b1", role_title: "Kitchen Assistant", contract_type: "Part-Time",  start_date: "2023-06-15", documents: {}, users: { name: "Sam Staff",    email: "sam@ranna.co.uk",  role: "staff"   }, branches: { name: "Ranna Shoreditch" } },
  { id: "sp3", user_id: "u4", branch_id: "b2", role_title: "Front of House",    contract_type: "Zero Hours", start_date: "2023-09-01", documents: {}, users: { name: "Jamie Davis",   email: "jamie@ranna.co.uk",role: "staff"   }, branches: { name: "Ranna Brixton" } },
  { id: "sp4", user_id: "u5", branch_id: "b3", role_title: "Sous Chef",          contract_type: "Full-Time",  start_date: "2021-11-20", documents: {}, users: { name: "Priya Patel",   email: "priya@ranna.co.uk",role: "staff"   }, branches: { name: "Ranna Hackney" } },
]

export const MOCK_HR_FORMS: Record<string, any[]> = {
  sp1: [
    { id: "hf1", staff_id: "sp1", form_name: "Employment Contract (0 Hour)", form_data: { notes: "Full-time salaried contract agreed", date: "2022-03-01" }, signed: true, submitted_at: "2022-03-01T09:00:00Z", status: "signed" },
    { id: "hf2", staff_id: "sp1", form_name: "Handbook Acknowledgement",     form_data: { notes: "Acknowledged and signed", date: "2022-03-01" }, signed: true, submitted_at: "2022-03-01T09:30:00Z", status: "signed" },
    { id: "hf3", staff_id: "sp1", form_name: "Personal Information Form",    form_data: { notes: "All details provided", date: "2022-03-02" }, signed: false, submitted_at: "2022-03-02T10:00:00Z", status: "completed" },
  ],
  sp2: [
    { id: "hf4", staff_id: "sp2", form_name: "Job Application Form",         form_data: { notes: "Applied via indeed", date: "2023-06-01" }, signed: true, submitted_at: "2023-06-01T11:00:00Z", status: "signed" },
    { id: "hf5", staff_id: "sp2", form_name: "Handbook Acknowledgement",     form_data: {}, signed: false, submitted_at: null, status: "in_progress" },
  ],
}

export const MOCK_TRAINING_MODULES = [
  { id: "tm1", title: "Food Safety Level 2 Induction",   role_target: "All",     video_url: null, description: "Basic food hygiene and safety procedures required for all staff." },
  { id: "tm2", title: "Fire Safety & Evacuation",         role_target: "All",     video_url: null, description: "Fire prevention, extinguisher types, and evacuation procedure." },
  { id: "tm3", title: "Manual Handling",                  role_target: "All",     video_url: null, description: "Safe lifting techniques and preventing injury." },
  { id: "tm4", title: "Allergen Awareness",               role_target: "Kitchen", video_url: null, description: "The 14 major allergens and cross-contamination prevention." },
  { id: "tm5", title: "Opening & Closing Procedures",     role_target: "Manager", video_url: null, description: "Security, cash handling, and equipment checks." },
  { id: "tm6", title: "Customer Service Standards",       role_target: "Front",   video_url: null, description: "Ranna service standards and complaint handling." },
  { id: "tm7", title: "HACCP Principles",                 role_target: "Kitchen", video_url: null, description: "Hazard Analysis Critical Control Points for kitchen staff." },
  { id: "tm8", title: "Cash Handling & Till Operations",  role_target: "Front",   video_url: null, description: "Till operations and end-of-day reconciliation." },
  { id: "tm9", title: "Delivery Driver Safety",           role_target: "Driver",  video_url: null, description: "Road safety, vehicle checks, and food temperature during delivery." },
  { id: "tm10",title: "Manager Leadership & Compliance",  role_target: "Manager", video_url: null, description: "People management, compliance responsibilities, and operational oversight." },
]

export const MOCK_TRAINING_COMPLETIONS = [
  { id: "tc1", staff_id: "sp1", module_id: "tm1", completed_at: "2023-01-10T10:00:00Z", acknowledged: true },
  { id: "tc2", staff_id: "sp1", module_id: "tm2", completed_at: "2023-01-11T10:00:00Z", acknowledged: true },
  { id: "tc3", staff_id: "sp1", module_id: "tm5", completed_at: "2023-01-12T10:00:00Z", acknowledged: true },
  { id: "tc4", staff_id: "sp2", module_id: "tm1", completed_at: "2023-07-01T10:00:00Z", acknowledged: true },
]

export const MOCK_STAFF_COMPLETIONS = MOCK_STAFF.map((sp) => {
  const comps = MOCK_TRAINING_COMPLETIONS.filter((tc) => tc.staff_id === sp.id && tc.acknowledged)
  return { ...sp, completed: comps.length, total: MOCK_TRAINING_MODULES.length }
})

export const MOCK_VISITORS = [
  { id: "v1", branch_id: "b1", visitor_name: "James Thornton",  company: "EHO Council",       purpose: "Food hygiene inspection",  host_staff: "Maya Manager", time_in: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), time_out: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), document_url: null, logged_by: "mock-admin-001", branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "v2", branch_id: "b1", visitor_name: "Sarah Chen",       company: "Gas Safe Register",  purpose: "Annual gas safety check",  host_staff: "Alex Admin",   time_in: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), time_out: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), document_url: null, logged_by: "mock-admin-001", branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
  { id: "v3", branch_id: "b1", visitor_name: "Mike Rahman",       company: null,                 purpose: "Job interview",            host_staff: "Maya Manager", time_in: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), time_out: null,                                                         document_url: null, logged_by: "mock-admin-001", branches: { name: "Ranna Shoreditch" }, users: { name: "Alex Admin" } },
]

export const MOCK_NOTIFICATIONS = [
  { id: "n1", user_id: "mock-admin-001", branch_id: "b1", type: "document_expiring", message: 'Document "Public Liability Insurance" expires in 4 days.',   is_read: false, created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
  { id: "n2", user_id: "mock-admin-001", branch_id: "b3", type: "document_expiring", message: 'Document "Premises Licence" expires in 2 days.',               is_read: false, created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: "n3", user_id: "mock-admin-001", branch_id: "b1", type: "log_overdue",        message: '"Fridge & Freezer Temperature Log" not submitted today at Ranna Shoreditch.', is_read: false, created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: "n4", user_id: "mock-admin-001", branch_id: "b4", type: "order_due",          message: 'Order from "CleanPro Supplies" is due today.',                is_read: true,  created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
  { id: "n5", user_id: "mock-admin-001", branch_id: "b2", type: "training_overdue",   message: 'A staff member has not completed training: "Allergen Awareness".', is_read: true, created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() },
]

export const MOCK_STORE_ITEMS = [
  { id: "si1",  name: "Food Hygiene Rating Certificate",      category: "Food Safety",    required: true,  description: "Must be displayed at entrance" },
  { id: "si2",  name: "Food Allergen Information",             category: "Food Safety",    required: true,  description: "Full allergen menu or board" },
  { id: "si3",  name: "Hand Washing Procedure Poster",         category: "Hygiene",        required: true,  description: "Near every sink" },
  { id: "si4",  name: "Fire Exit Sign",                        category: "Fire Safety",    required: true,  description: "Above all exit doors" },
  { id: "si5",  name: "Fire Extinguisher Location Sign",       category: "Fire Safety",    required: true,  description: "Near extinguisher" },
  { id: "si6",  name: "First Aid Kit Location Sign",           category: "Health & Safety",required: true,  description: "Near first aid kit" },
  { id: "si7",  name: "CCTV Notice",                           category: "Legal",          required: true,  description: "Legal requirement if cameras present" },
  { id: "si8",  name: "No Smoking Sign",                       category: "Legal",          required: true,  description: "At entrance and inside" },
  { id: "si9",  name: "Licence / Permit to Trade",             category: "Legal",          required: true,  description: "Alcohol or food premises licence" },
  { id: "si10", name: "Health & Safety Law Poster",            category: "Legal",          required: true,  description: "Staff area (legal requirement)" },
  { id: "si11", name: "Employers Liability Insurance Cert",    category: "Legal",          required: true,  description: "Staff area" },
  { id: "si12", name: "Emergency Procedures Notice",           category: "Emergency",      required: true,  description: "Staff area visible" },
  { id: "si13", name: "Emergency Contact Numbers",             category: "Emergency",      required: true,  description: "Kitchen/office area" },
  { id: "si14", name: "Manual Handling Notice",                category: "Health & Safety",required: true,  description: "Staff/kitchen area" },
  { id: "si15", name: "PPE Requirements Poster",               category: "Health & Safety",required: true,  description: "Kitchen area" },
  { id: "si16", name: "Allergen Cross-Contamination Warning",  category: "Food Safety",    required: true,  description: "Kitchen area" },
  { id: "si17", name: "Cleaning Schedule (current week)",      category: "Food Safety",    required: true,  description: "Kitchen visible" },
  { id: "si18", name: "Opening Hours Sign",                    category: "Customer Info",  required: true,  description: "Window/door facing outward" },
  { id: "si19", name: "Privacy Policy Notice",                 category: "Legal",          required: true,  description: "Customer-facing area" },
  { id: "si20", name: "Waste Disposal Procedure",              category: "Environmental",  required: true,  description: "Near waste area" },
]

export const MOCK_STORE_CHECKS: Record<string, any> = {
  si1:  { status: "displayed",       notes: "" },
  si2:  { status: "displayed",       notes: "" },
  si3:  { status: "needs_replacing", notes: "Faded — order replacement" },
  si4:  { status: "displayed",       notes: "" },
  si5:  { status: "displayed",       notes: "" },
  si6:  { status: "missing",         notes: "Could not locate — check storage room" },
  si7:  { status: "displayed",       notes: "" },
  si8:  { status: "displayed",       notes: "" },
  si9:  { status: "displayed",       notes: "" },
  si10: { status: "displayed",       notes: "" },
}

export const MOCK_USERS = [
  { id: "mock-admin-001", name: "Alex Admin",   email: "admin@ranna.co.uk",   role: "admin",   branch_id: null, created_at: "2024-01-01T00:00:00Z", branches: null },
  { id: "u2",             name: "Maya Manager", email: "maya@ranna.co.uk",    role: "manager", branch_id: "b1", created_at: "2024-02-01T00:00:00Z", branches: { name: "Ranna Shoreditch" } },
  { id: "u3",             name: "Sam Staff",    email: "sam@ranna.co.uk",     role: "staff",   branch_id: "b1", created_at: "2024-03-01T00:00:00Z", branches: { name: "Ranna Shoreditch" } },
  { id: "u4",             name: "Jamie Davis",  email: "jamie@ranna.co.uk",   role: "staff",   branch_id: "b2", created_at: "2024-04-01T00:00:00Z", branches: { name: "Ranna Brixton" } },
  { id: "u5",             name: "Priya Patel",  email: "priya@ranna.co.uk",   role: "staff",   branch_id: "b3", created_at: "2024-05-01T00:00:00Z", branches: { name: "Ranna Hackney" } },
]
