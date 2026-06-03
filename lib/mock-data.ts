// ─── Branches ───────────────────────────────────────────────────────────────
export const BRANCHES = [
  { id: 1, name: "Dalston",        address: "Dalston, London" },
  { id: 2, name: "Bow",            address: "Bow, London" },
  { id: 3, name: "Southwoodford",  address: "South Woodford, London" },
  { id: 4, name: "Old Kent Road",  address: "Old Kent Road, London" },
  { id: 5, name: "Walthamstow",    address: "Walthamstow, London" },
]

export type Branch = typeof BRANCHES[number]

// ─── Documents ───────────────────────────────────────────────────────────────
export const DOCUMENTS = [
  { id: "doc1",  branch: "Dalston",       title: "Companies House Certificate",      category: "Company Information",       status: "Valid",          expiry_date: "2027-01-15", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc2",  branch: "Dalston",       title: "Food Business Registration",        category: "Food Business Registration", status: "Valid",          expiry_date: null,          uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc3",  branch: "Bow",           title: "Public Liability Insurance",        category: "Insurance",                 status: "Expiring Soon",  expiry_date: "2026-06-25", uploaded_by: "Maya Manager", file_url: "#" },
  { id: "doc4",  branch: "Dalston",       title: "Employer Liability Insurance",      category: "Insurance",                 status: "Valid",          expiry_date: "2026-12-01", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc5",  branch: "Southwoodford", title: "Waste Carrier Licence",             category: "Waste & Carrier",           status: "Expired",        expiry_date: "2025-12-31", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc6",  branch: "Old Kent Road", title: "Gas Safety Certificate",            category: "Building H&S Certificates", status: "Expiring Soon",  expiry_date: "2026-06-10", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc7",  branch: "Walthamstow",   title: "Electrical Installation Report",    category: "Building H&S Certificates", status: "Valid",          expiry_date: "2027-03-20", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc8",  branch: "Dalston",       title: "Business Bank Account Mandate",     category: "Banking & EPOS",            status: "Valid",          expiry_date: null,          uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc9",  branch: "Bow",           title: "Website Terms & Conditions",        category: "Web & Copyright",           status: "Valid",          expiry_date: null,          uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc10", branch: "Dalston",       title: "Uber Eats Partnership Agreement",   category: "Third Party Orders",        status: "Valid",          expiry_date: "2026-09-30", uploaded_by: "Maya Manager", file_url: "#" },
  { id: "doc11", branch: "Bow",           title: "Just Eat Registration Certificate", category: "Third Party Orders",        status: "Valid",          expiry_date: "2026-11-15", uploaded_by: "Maya Manager", file_url: "#" },
  { id: "doc12", branch: "Southwoodford", title: "Vehicle Insurance Certificate",     category: "Suppliers & Vehicles",      status: "Expiring Soon",  expiry_date: "2026-06-20", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc13", branch: "Old Kent Road", title: "Water Supply Agreement",            category: "Utilities",                 status: "Valid",          expiry_date: null,          uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc14", branch: "Walthamstow",   title: "Premises Licence",                  category: "Licensing",                 status: "Valid",          expiry_date: "2027-05-01", uploaded_by: "Alex Admin",   file_url: "#" },
  { id: "doc15", branch: "Dalston",       title: "Fire Risk Assessment",              category: "Building H&S Certificates", status: "Expired",        expiry_date: "2025-11-30", uploaded_by: "Alex Admin",   file_url: "#" },
]

export type Document = typeof DOCUMENTS[number]

// ─── Logs ─────────────────────────────────────────────────────────────────────
export const LOGS = [
  { id: "log1",  branch: "Dalston",       form_type: "Visitor Logbook",             submitted_by: "Sam Staff",    date: "2026-06-01", data: { visitor_name: "James Thornton", company: "EHO", purpose: "Inspection", time_in: "09:00", time_out: "11:00" } },
  { id: "log2",  branch: "Bow",           form_type: "Fire Drill Log",              submitted_by: "Maya Manager", date: "2026-05-30", data: { participants: "12", duration: "8 mins", issues: "None" } },
  { id: "log3",  branch: "Dalston",       form_type: "Alarm Log",                   submitted_by: "Sam Staff",    date: "2026-05-29", data: { type: "Smoke", result: "Pass", tested_by: "Sam Staff" } },
  { id: "log4",  branch: "Southwoodford", form_type: "Fridge/Freezer Temp Log",     submitted_by: "Alex Admin",   date: "2026-06-01", data: { unit: "Main Fridge", am_temp: "3°C", pm_temp: "4°C", in_range: "Yes" } },
  { id: "log5",  branch: "Old Kent Road", form_type: "EOD Report",                  submitted_by: "Maya Manager", date: "2026-05-31", data: { cash_total: "£1,240", staff_count: "5", issues: "None" } },
  { id: "log6",  branch: "Walthamstow",   form_type: "Cooking Temp Log",            submitted_by: "Sam Staff",    date: "2026-06-01", data: { dish: "Chicken Tikka", target: "75°C", actual: "78°C", cook: "Ahmed Ali" } },
  { id: "log7",  branch: "Dalston",       form_type: "Delivery Checklist",          submitted_by: "Sam Staff",    date: "2026-06-01", data: { supplier: "London Fresh", temp: "3°C", condition: "Good", signed_by: "Sam Staff" } },
  { id: "log8",  branch: "Bow",           form_type: "Cleaning Log (Front)",        submitted_by: "Maya Manager", date: "2026-05-31", data: { area: "Front of house", completed: "Yes", signed_by: "Maya Manager" } },
  { id: "log9",  branch: "Southwoodford", form_type: "Hazard Report",               submitted_by: "Alex Admin",   date: "2026-05-28", data: { location: "Kitchen", description: "Wet floor", risk: "Medium", action: "Wet floor sign placed" } },
  { id: "log10", branch: "Old Kent Road", form_type: "Staff Sign In/Out",           submitted_by: "Maya Manager", date: "2026-06-01", data: { name: "John Smith", role: "Chef", time_in: "08:00", time_out: "16:00" } },
  { id: "log11", branch: "Walthamstow",   form_type: "SFBB Opening/Closing",        submitted_by: "Sam Staff",    date: "2026-06-01", data: { type: "Opening", signed_by: "Sam Staff" } },
  { id: "log12", branch: "Dalston",       form_type: "Extinguisher Check",          submitted_by: "Sam Staff",    date: "2026-05-27", data: { location: "Kitchen", tampered: "No", condition: "Good", initials: "SS" } },
  { id: "log13", branch: "Bow",           form_type: "Emergency Lighting Log",      submitted_by: "Maya Manager", date: "2026-05-25", data: { tested_by: "Maya Manager", result: "Pass", notes: "All units functional" } },
  { id: "log14", branch: "Southwoodford", form_type: "Cooling Method Log",          submitted_by: "Alex Admin",   date: "2026-05-30", data: { dish: "Rice", start_time: "14:00", temp_90min: "35°C", temp_4hr: "8°C", method: "Blast chiller" } },
  { id: "log15", branch: "Old Kent Road", form_type: "Laundry Log",                 submitted_by: "Maya Manager", date: "2026-05-30", data: { items_sent: "12 aprons", items_returned: "10 aprons", supplier: "CleanCo" } },
  { id: "log16", branch: "Walthamstow",   form_type: "Incident/Accident Log",       submitted_by: "Sam Staff",    date: "2026-05-29", data: { person: "Staff member", type: "Minor burn", action: "First aid applied" } },
  { id: "log17", branch: "Dalston",       form_type: "Driver Timesheet",            submitted_by: "Sam Staff",    date: "2026-06-01", data: { driver: "Karim Diallo", start: "17:00", end: "22:00", orders: "24" } },
  { id: "log18", branch: "Bow",           form_type: "Customer Complaint Log",      submitted_by: "Maya Manager", date: "2026-05-28", data: { complaint: "Long wait time", action: "Apology and discount voucher", resolved: "Yes" } },
  { id: "log19", branch: "Southwoodford", form_type: "Training Record Log",         submitted_by: "Alex Admin",   date: "2026-05-20", data: { staff: "New joiner", training: "Food safety induction", completed_by: "Head Chef" } },
  { id: "log20", branch: "Old Kent Road", form_type: "Equipment Maintenance Log",   submitted_by: "Maya Manager", date: "2026-05-22", data: { equipment: "Commercial oven", issue: "Temperature calibration", action: "Engineer called" } },
]

export type Log = {
  id: string
  branch: string
  form_type: string
  submitted_by: string
  date: string
  data: Record<string, unknown>
}

// ─── Stock Orders ─────────────────────────────────────────────────────────────
export const STOCK_ORDERS = [
  { id: "ord1",  branch: "Dalston",       supplier: "London Fresh Supplies",   items: "Salad, Tomatoes, Onions, Peppers",      frequency: "Weekly",      send_via: "whatsapp", contact: "+447700900001", last_ordered: "2026-05-25", next_due: "2026-06-01", status: "Pending" },
  { id: "ord2",  branch: "Dalston",       supplier: "Metro Wholesale Meats",   items: "Chicken, Lamb, Beef mince",            frequency: "Weekly",      send_via: "email",    contact: "sales@metro.co.uk", last_ordered: "2026-05-25", next_due: "2026-06-01", status: "Sent" },
  { id: "ord3",  branch: "Bow",           supplier: "Brixton Beverages Ltd",   items: "Still water, Sparkling, Juices",       frequency: "Fortnightly", send_via: "email",    contact: "orders@brixton.co.uk", last_ordered: "2026-05-18", next_due: "2026-06-01", status: "Pending" },
  { id: "ord4",  branch: "Southwoodford", supplier: "CleanPro Supplies",       items: "Dishwasher tabs, Sanitiser, Blue cloths", frequency: "Monthly",    send_via: "whatsapp", contact: "+447700900004", last_ordered: "2026-05-01", next_due: "2026-06-01", status: "Pending" },
  { id: "ord5",  branch: "Old Kent Road", supplier: "Spice Route Wholesale",   items: "Mixed spices, Basmati rice, Lentils",  frequency: "Fortnightly", send_via: "whatsapp", contact: "+447700900005", last_ordered: "2026-05-18", next_due: "2026-06-01", status: "Pending" },
  { id: "ord6",  branch: "Walthamstow",   supplier: "National Dairy Co",       items: "Milk (6x4L), Cream, Butter",           frequency: "Weekly",      send_via: "email",    contact: "orders@dairy.co.uk", last_ordered: "2026-05-25", next_due: "2026-06-01", status: "Pending" },
  { id: "ord7",  branch: "Dalston",       supplier: "Chef's Choice Oils",      items: "Vegetable oil 20L, Olive oil 5L",      frequency: "Quarterly",   send_via: "email",    contact: "trade@chefsoils.co.uk", last_ordered: "2026-03-01", next_due: "2026-06-01", status: "Pending" },
  { id: "ord8",  branch: "Bow",           supplier: "Packaging Direct",        items: "Takeaway boxes, Bags, Napkins, Cups",  frequency: "Fortnightly", send_via: "email",    contact: "orders@packaging.co.uk", last_ordered: "2026-05-18", next_due: "2026-06-01", status: "Sent" },
  { id: "ord9",  branch: "All Branches",  supplier: "Uniform Supplier UK",     items: "Chef whites, Aprons, Caps",            frequency: "Annual",      send_via: "email",    contact: "b2b@uniforms.co.uk", last_ordered: "2026-01-15", next_due: "2027-01-15", status: "Sent" },
  { id: "ord10", branch: "All Branches",  supplier: "Fire Safety Equipment",   items: "Extinguisher refill, Smoke alarms",    frequency: "Annual",      send_via: "email",    contact: "service@firesafe.co.uk", last_ordered: "2026-02-01", next_due: "2027-02-01", status: "Sent" },
]

export type StockOrder = typeof STOCK_ORDERS[number]

// ─── Staff ────────────────────────────────────────────────────────────────────
export const STAFF = [
  { id: "st1", name: "Maya Manager",  email: "manager@ranna.co.uk",  role: "manager", branch: "Dalston",       contract_type: "Full-Time",  start_date: "2022-03-01", training_completion: 90, onboarding_pct: 100 },
  { id: "st2", name: "Sam Staff",     email: "staff@ranna.co.uk",    role: "staff",   branch: "Dalston",       contract_type: "Part-Time",  start_date: "2023-06-15", training_completion: 65, onboarding_pct: 80  },
  { id: "st3", name: "Jamie Davis",   email: "jamie@ranna.co.uk",    role: "staff",   branch: "Bow",           contract_type: "Zero Hours", start_date: "2023-09-01", training_completion: 45, onboarding_pct: 60  },
  { id: "st4", name: "Priya Patel",   email: "priya@ranna.co.uk",    role: "staff",   branch: "Southwoodford", contract_type: "Full-Time",  start_date: "2021-11-20", training_completion: 100, onboarding_pct: 100 },
  { id: "st5", name: "Ahmed Ali",     email: "ahmed@ranna.co.uk",    role: "staff",   branch: "Old Kent Road", contract_type: "Full-Time",  start_date: "2024-01-10", training_completion: 55, onboarding_pct: 70  },
  { id: "st6", name: "Karim Diallo",  email: "karim@ranna.co.uk",    role: "staff",   branch: "Walthamstow",   contract_type: "Zero Hours", start_date: "2024-04-01", training_completion: 30, onboarding_pct: 50  },
]

export type Staff = typeof STAFF[number]

// ─── HR Forms (49) ────────────────────────────────────────────────────────────
export const HR_FORM_NAMES = [
  "Job Application Form", "Interview Notes Form", "Reference Request Letter", "Reference Response Form",
  "Right to Work Checklist", "DBS Consent Form", "Offer Letter Template", "Contract (Full-Time)",
  "Contract (Part-Time)", "Contract (Zero Hours)", "Personal Information Form", "Emergency Contact Form",
  "Equality & Diversity Monitoring Form", "Staff Handbook Acknowledgement", "Health Declaration Form",
  "Induction Checklist (Day 1)", "Induction Checklist (Week 1)", "Probation Review (1 Month)",
  "Probation Review (3 Month)", "Probation Review (6 Month)", "Annual Appraisal Form",
  "Salary Review Form", "Promotion / Role Change Form", "Training Request Form",
  "Training Completion Record", "Food Safety Certificate Record", "Fire Safety Training Record",
  "Manual Handling Training Record", "Allergen Awareness Record", "Holiday Request Form",
  "Holiday Approval / Refusal Form", "Sickness Absence Notification Form", "Return to Work Interview Form",
  "Bradford Factor Calculation Sheet", "Maternity Leave Request Form", "Paternity Leave Request Form",
  "Flexible Working Request Form", "Overtime Authorisation Form", "Shift Change / Swap Request Form",
  "Disciplinary Hearing Invitation Letter", "Written Warning Form", "Final Written Warning Form",
  "Dismissal Letter Template", "Appeal Submission Form", "Grievance Form",
  "Investigation Report Form", "Resignation Acceptance Letter", "Exit Interview Form",
  "Uniform / Equipment Issue Record",
]

export const HR_FORM_STATUSES = ["Not Started", "In Progress", "Completed"] as const
export type HRFormStatus = typeof HR_FORM_STATUSES[number]

export const HR_FORMS = HR_FORM_NAMES.map((name, i) => ({
  id: `hrf${i + 1}`,
  name,
  status: (i < 12 ? "Completed" : i < 20 ? "In Progress" : "Not Started") as HRFormStatus,
}))

// ─── Training Modules (31) ────────────────────────────────────────────────────
export const TRAINING_MODULES = [
  // All Staff (7)
  { id: "tm1",  title: "Food Safety Level 2 Induction",       role_target: "All Staff",   video_url: "#", description: "Basic food hygiene and safety required for all team members." },
  { id: "tm2",  title: "Fire Safety & Evacuation Drill",       role_target: "All Staff",   video_url: "#", description: "Fire prevention, extinguisher use, and full evacuation procedure." },
  { id: "tm3",  title: "Manual Handling Awareness",            role_target: "All Staff",   video_url: "#", description: "Safe lifting techniques to prevent back and musculoskeletal injury." },
  { id: "tm4",  title: "Health & Safety Induction",            role_target: "All Staff",   video_url: "#", description: "Workplace H&S responsibilities, PPE, and hazard reporting." },
  { id: "tm5",  title: "Allergen Awareness (Level 1)",         role_target: "All Staff",   video_url: "#", description: "The 14 major allergens, labelling requirements, and guest communication." },
  { id: "tm6",  title: "COSHH Awareness",                     role_target: "All Staff",   video_url: "#", description: "Safe use, storage, and disposal of cleaning chemicals." },
  { id: "tm7",  title: "Equality, Diversity & Inclusion",     role_target: "All Staff",   video_url: "#", description: "Workplace equality, anti-discrimination policy, and inclusive behaviour." },
  // Kitchen (6)
  { id: "tm8",  title: "HACCP Principles for Kitchen Staff",  role_target: "Kitchen",     video_url: "#", description: "Hazard Analysis Critical Control Points — identifying and managing food safety risks." },
  { id: "tm9",  title: "Allergen Cross-Contamination Control",role_target: "Kitchen",     video_url: "#", description: "Practical steps to prevent allergen cross-contact during food prep." },
  { id: "tm10", title: "Temperature Control & Probe Use",     role_target: "Kitchen",     video_url: "#", description: "Correct food temperatures, probe calibration, and recording." },
  { id: "tm11", title: "Cleaning & Disinfection Procedures",  role_target: "Kitchen",     video_url: "#", description: "Cleaning schedules, chemical dilution, and verification methods." },
  { id: "tm12", title: "Knife Safety & Equipment Use",        role_target: "Kitchen",     video_url: "#", description: "Safe handling of knives, slicers, and commercial kitchen equipment." },
  { id: "tm13", title: "Delivery Acceptance & Storage",       role_target: "Kitchen",     video_url: "#", description: "Checking deliveries for temp, condition, and correct storage practices." },
  // Front of House (5)
  { id: "tm14", title: "Customer Service Standards",          role_target: "Front",       video_url: "#", description: "Ranna service standards, complaint handling, and brand representation." },
  { id: "tm15", title: "Cash Handling & Till Operations",     role_target: "Front",       video_url: "#", description: "Till procedures, cash reconciliation, and end-of-day report." },
  { id: "tm16", title: "GDPR & Data Handling",               role_target: "Front",       video_url: "#", description: "Customer data protection, card payment security, and GDPR basics." },
  { id: "tm17", title: "Alcohol Awareness & Challenge 25",   role_target: "Front",       video_url: "#", description: "Licensing law, responsible alcohol service, and age-verification policy." },
  { id: "tm18", title: "Opening & Closing Procedures (FOH)", role_target: "Front",       video_url: "#", description: "Front of house setup, cash float, security checks, and lock-up routine." },
  // Delivery Driver (4)
  { id: "tm19", title: "Delivery Driver Safety & Road Law",  role_target: "Driver",      video_url: "#", description: "Road safety rules, vehicle checks, and handling road incidents." },
  { id: "tm20", title: "Food Temperature During Delivery",   role_target: "Driver",      video_url: "#", description: "Insulated bag use, temperature requirements, and recording." },
  { id: "tm21", title: "Customer Interaction & Etiquette",   role_target: "Driver",      video_url: "#", description: "Delivery etiquette, handling complaints, and brand representation." },
  { id: "tm22", title: "App & Order Management (Platforms)", role_target: "Driver",      video_url: "#", description: "Using Uber Eats, Just Eat, and Deliveroo apps for order handling." },
  // Manager (5)
  { id: "tm23", title: "Manager Leadership & Team Briefing", role_target: "Manager",     video_url: "#", description: "Daily briefings, managing rotas, and motivating the team." },
  { id: "tm24", title: "Compliance Responsibilities",        role_target: "Manager",     video_url: "#", description: "Legal compliance obligations, audit preparation, and record-keeping." },
  { id: "tm25", title: "Stock Control & Order Management",   role_target: "Manager",     video_url: "#", description: "PAR levels, supplier communication, and minimising wastage." },
  { id: "tm26", title: "HR Basics for Managers",            role_target: "Manager",     video_url: "#", description: "Disciplinary procedures, appraisals, and absence management." },
  { id: "tm27", title: "Financial Reporting & EOD",         role_target: "Manager",     video_url: "#", description: "Cash management, EOD reports, and spotting discrepancies." },
  // Head Chef (2)
  { id: "tm28", title: "Head Chef: Menu & Nutritional Info", role_target: "Head Chef",   video_url: "#", description: "Menu planning, nutritional labelling obligations, and allergen declaration." },
  { id: "tm29", title: "Kitchen Team Management",            role_target: "Head Chef",   video_url: "#", description: "Leading the kitchen team, briefings, managing performance." },
  // External Certified (2)
  { id: "tm30", title: "Level 2 Food Safety (Highfield)",   role_target: "External",    video_url: "#", description: "Accredited external food safety qualification — required for all food handlers." },
  { id: "tm31", title: "First Aid at Work (3-day HSE)",     role_target: "External",    video_url: "#", description: "HSE-approved first aid certification — required for nominated staff per site." },
]

export type TrainingModule = typeof TRAINING_MODULES[number]

// ─── Training Completions ─────────────────────────────────────────────────────
export const TRAINING_COMPLETIONS: { id: string; staff_id: string; module_id: string; completed_at: string; acknowledged: boolean }[] = [
  { id: "tc1",  staff_id: "st1", module_id: "tm1",  completed_at: "2022-03-10T10:00:00Z", acknowledged: true  },
  { id: "tc2",  staff_id: "st1", module_id: "tm2",  completed_at: "2022-03-11T10:00:00Z", acknowledged: true  },
  { id: "tc3",  staff_id: "st1", module_id: "tm3",  completed_at: "2022-03-12T10:00:00Z", acknowledged: true  },
  { id: "tc4",  staff_id: "st1", module_id: "tm4",  completed_at: "2022-03-13T10:00:00Z", acknowledged: true  },
  { id: "tc5",  staff_id: "st1", module_id: "tm5",  completed_at: "2022-03-14T10:00:00Z", acknowledged: true  },
  { id: "tc6",  staff_id: "st1", module_id: "tm23", completed_at: "2022-04-01T10:00:00Z", acknowledged: true  },
  { id: "tc7",  staff_id: "st1", module_id: "tm24", completed_at: "2022-04-02T10:00:00Z", acknowledged: true  },
  { id: "tc8",  staff_id: "st2", module_id: "tm1",  completed_at: "2023-06-20T10:00:00Z", acknowledged: true  },
  { id: "tc9",  staff_id: "st2", module_id: "tm2",  completed_at: "2023-06-21T10:00:00Z", acknowledged: true  },
  { id: "tc10", staff_id: "st2", module_id: "tm14", completed_at: "2023-07-01T10:00:00Z", acknowledged: false },
  { id: "tc11", staff_id: "st3", module_id: "tm1",  completed_at: "2023-09-10T10:00:00Z", acknowledged: true  },
  { id: "tc12", staff_id: "st4", module_id: "tm1",  completed_at: "2021-12-01T10:00:00Z", acknowledged: true  },
  { id: "tc13", staff_id: "st4", module_id: "tm2",  completed_at: "2021-12-02T10:00:00Z", acknowledged: true  },
  { id: "tc14", staff_id: "st4", module_id: "tm3",  completed_at: "2021-12-03T10:00:00Z", acknowledged: true  },
  { id: "tc15", staff_id: "st4", module_id: "tm4",  completed_at: "2021-12-04T10:00:00Z", acknowledged: true  },
  { id: "tc16", staff_id: "st4", module_id: "tm5",  completed_at: "2021-12-05T10:00:00Z", acknowledged: true  },
  { id: "tc17", staff_id: "st4", module_id: "tm8",  completed_at: "2021-12-10T10:00:00Z", acknowledged: true  },
]

// ─── Store Display Items (44) ─────────────────────────────────────────────────
export const STORE_ITEMS = [
  { id: "si1",  name: "Food Hygiene Rating Certificate",        category: "Food Safety",     required: true },
  { id: "si2",  name: "Food Allergen Information Board",         category: "Food Safety",     required: true },
  { id: "si3",  name: "Hand Washing Procedure Poster",           category: "Hygiene",         required: true },
  { id: "si4",  name: "Glove Use Reminder Poster",               category: "Hygiene",         required: true },
  { id: "si5",  name: "Fire Exit Sign (Front Door)",             category: "Fire Safety",     required: true },
  { id: "si6",  name: "Fire Exit Sign (Back Door)",              category: "Fire Safety",     required: true },
  { id: "si7",  name: "Fire Extinguisher Location Sign",         category: "Fire Safety",     required: true },
  { id: "si8",  name: "Fire Action Notice",                      category: "Fire Safety",     required: true },
  { id: "si9",  name: "Fire Assembly Point Sign",                category: "Fire Safety",     required: true },
  { id: "si10", name: "First Aid Kit Location Sign",             category: "Health & Safety", required: true },
  { id: "si11", name: "Accident Book Location Sign",             category: "Health & Safety", required: true },
  { id: "si12", name: "Manual Handling Guidance Poster",         category: "Health & Safety", required: true },
  { id: "si13", name: "PPE Requirements Poster (Kitchen)",       category: "Health & Safety", required: true },
  { id: "si14", name: "CCTV Notice",                             category: "Legal",           required: true },
  { id: "si15", name: "No Smoking Sign (Entrance)",              category: "Legal",           required: true },
  { id: "si16", name: "No Smoking Sign (Interior)",              category: "Legal",           required: true },
  { id: "si17", name: "Premises Licence Display",                category: "Legal",           required: true },
  { id: "si18", name: "Health & Safety Law Poster",              category: "Legal",           required: true },
  { id: "si19", name: "Employers Liability Insurance Cert",      category: "Legal",           required: true },
  { id: "si20", name: "Privacy Policy Notice",                   category: "Legal",           required: true },
  { id: "si21", name: "GDPR Data Controller Sign",               category: "Legal",           required: true },
  { id: "si22", name: "Opening Hours Sign",                      category: "Customer Info",   required: true },
  { id: "si23", name: "Wi-Fi Password Display",                  category: "Customer Info",   required: false },
  { id: "si24", name: "Menu Board (Main)",                       category: "Customer Info",   required: true },
  { id: "si25", name: "Specials Board",                          category: "Customer Info",   required: false },
  { id: "si26", name: "Deliveroo / Uber Eats QR Code",           category: "Customer Info",   required: false },
  { id: "si27", name: "Allergen Cross-Contamination Warning",    category: "Food Safety",     required: true },
  { id: "si28", name: "Cleaning Schedule (Current Week)",        category: "Food Safety",     required: true },
  { id: "si29", name: "Temperature Log Sheet (Fridge/Freezer)",  category: "Food Safety",     required: true },
  { id: "si30", name: "SFBB Diary (Safe Methods)",               category: "Food Safety",     required: true },
  { id: "si31", name: "Waste Disposal Procedure Sign",           category: "Environmental",   required: true },
  { id: "si32", name: "Recycling Bin Labels",                    category: "Environmental",   required: true },
  { id: "si33", name: "Emergency Contact Numbers List",          category: "Emergency",       required: true },
  { id: "si34", name: "Emergency Procedures Notice",             category: "Emergency",       required: true },
  { id: "si35", name: "Gas Isolation Point Notice",              category: "Emergency",       required: true },
  { id: "si36", name: "Water Isolation Point Notice",            category: "Emergency",       required: true },
  { id: "si37", name: "Ranna Brand Poster A1 (Entrance)",        category: "Branding",        required: false },
  { id: "si38", name: "Ranna Social Media Handles Sign",         category: "Branding",        required: false },
  { id: "si39", name: "Loyalty Card Offer Display",              category: "Promotions",      required: false },
  { id: "si40", name: "Current Promotion Poster",                category: "Promotions",      required: false },
  { id: "si41", name: "Staff Notice Board (Rotas/Comms)",        category: "Internal",        required: true },
  { id: "si42", name: "Grievance Procedure Summary (Staff)",     category: "Internal",        required: true },
  { id: "si43", name: "Equal Opportunities Statement (Staff)",   category: "Internal",        required: true },
  { id: "si44", name: "GDPR Staff Rights Summary",               category: "Internal",        required: true },
]

export type StoreItem = typeof STORE_ITEMS[number]

type StoreCheckEntry = { status: "Displayed" | "Missing" | "Needs Replacing"; last_checked: string; photo: string | null }

// Only explicit "Needs Replacing" overrides are stored here.
// Items with no files default to "Missing", items with files default to "Displayed"
// — that logic lives in the page's getCheck() function.
export const STORE_CHECKS_DEFAULT: Record<string, StoreCheckEntry> = {
  D6:  { status: "Needs Replacing", last_checked: "2026-05-28", photo: null }, // Staff Certificate — expired
  D11: { status: "Needs Replacing", last_checked: "2026-05-28", photo: null }, // Staff Hygiene Rules — faded
  D14: { status: "Needs Replacing", last_checked: "2026-05-28", photo: null }, // No Smoking — torn
  D29: { status: "Needs Replacing", last_checked: "2026-05-28", photo: null }, // Allergy Poster Notice — old allergen list
  D32: { status: "Needs Replacing", last_checked: "2026-05-28", photo: null }, // Food Safety Checklist — out of date
}

// ─── HR Policies ──────────────────────────────────────────────────────────────
export const HR_POLICIES = [
  { id: "pol1",  title: "Health & Safety Policy",                  category: "H&S Policies",           branch: "All", status: "Valid",          expiry_date: "2027-01-01", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol2",  title: "Fire Safety & Evacuation Policy",         category: "Fire Safety & Evacuation",branch: "All", status: "Valid",          expiry_date: "2027-01-01", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol3",  title: "Equality & Diversity Policy",             category: "Equality & Diversity",    branch: "All", status: "Valid",          expiry_date: "2027-06-01", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol4",  title: "Staff Handbook v4",                       category: "Staff Handbook",          branch: "All", status: "Valid",          expiry_date: null,          uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol5",  title: "Fire Risk Assessment — Dalston",          category: "Risk Assessments",        branch: "Dalston", status: "Expired",    expiry_date: "2025-11-30", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol6",  title: "Fire Risk Assessment — Bow",              category: "Risk Assessments",        branch: "Bow", status: "Valid",          expiry_date: "2026-08-01", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol7",  title: "Fire Risk Assessment — Southwoodford",    category: "Risk Assessments",        branch: "Southwoodford", status: "Expiring Soon", expiry_date: "2026-06-20", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol8",  title: "Fire Risk Assessment — Old Kent Road",    category: "Risk Assessments",        branch: "Old Kent Road", status: "Valid", expiry_date: "2026-10-01", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol9",  title: "General Risk Assessment — Kitchens",      category: "Risk Assessments",        branch: "All", status: "Valid",          expiry_date: "2026-12-01", uploaded_by: "Alex Admin", file_url: "#" },
  { id: "pol10", title: "Anti-Bribery & Corruption Policy",        category: "H&S Policies",           branch: "All", status: "Valid",          expiry_date: "2027-01-01", uploaded_by: "Alex Admin", file_url: "#" },
]

export type HRPolicy = typeof HR_POLICIES[number]

// ─── Job Roles (16) ──────────────────────────────────────────────────────────
export const JOB_ROLES = [
  { id: "jr1",  title: "Head Chef",               job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr2",  title: "Sous Chef",               job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr3",  title: "Chef de Partie",           job_ad: "Missing", job_desc: "Valid", interview_qs: "Missing", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr4",  title: "Commis Chef",              job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr5",  title: "Kitchen Porter",           job_ad: "Valid", job_desc: "Missing", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr6",  title: "Restaurant Manager",       job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr7",  title: "Shift Manager",            job_ad: "Valid", job_desc: "Valid", interview_qs: "Missing", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr8",  title: "Front of House Manager",   job_ad: "Missing", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr9",  title: "Waiter / Waitress",        job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr10", title: "Cashier",                  job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Missing", application_form: "Valid" },
  { id: "jr11", title: "Delivery Driver",          job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr12", title: "Takeaway Operator",        job_ad: "Missing", job_desc: "Missing", interview_qs: "Missing", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr13", title: "Cleaning Staff",           job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr14", title: "General Assistant",        job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr15", title: "Catering Assistant",       job_ad: "Missing", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
  { id: "jr16", title: "Operations Supervisor",    job_ad: "Valid", job_desc: "Valid", interview_qs: "Valid", offer_letter: "Valid", application_form: "Valid" },
]

export type JobRole = typeof JOB_ROLES[number]

// ─── Notifications ────────────────────────────────────────────────────────────
export const NOTIFICATIONS = [
  { id: "n1", type: "document_expiring", message: 'Document "Public Liability Insurance" (Bow) expires in 24 days.',         is_read: false, created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
  { id: "n2", type: "log_overdue",       message: '"Fridge/Freezer Temp Log" not submitted today at Southwoodford.',          is_read: false, created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: "n3", type: "order_due",         message: 'Stock order from "London Fresh Supplies" is due today (Dalston).',         is_read: false, created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
]

export type Notification = typeof NOTIFICATIONS[number]
