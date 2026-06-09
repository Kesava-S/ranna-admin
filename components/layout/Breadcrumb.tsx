"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"

const SEGMENT_MAP: Record<string, string> = {
  "dashboard":               "Dashboard",
  "document-vault":          "Document Vault",
  "documents":               "Document Vault",
  "by-store":                "Documents by Store",
  "by-category":             "Documents by Category",
  "expiry-tracker":          "Expiry Tracker",
  "compliance":              "Compliance",
  "calendar":                "Compliance Calendar",
  "annual-policy":           "Annual Policy Review",
  "fire-drills":             "Fire Drill Log",
  "cross-store":             "Cross-Store Status",
  "renewal-tracker":         "Certificate Renewal Tracker",
  "stock-orders":            "Stock & Orders",
  "weekly":                  "Weekly Orders",
  "fortnightly":             "Fortnightly Orders",
  "quarterly":               "Quarterly Orders",
  "annual":                  "Annual Orders",
  "orders":                  "Active Orders",
  "finance":                 "Finance",
  "payroll":                 "Payroll Overview",
  "expense":                 "Expense Management",
  "hr-people":               "HR & People",
  "hr":                      "HR & People",
  "staff-paperwork":         "Staff Records",
  "onboarding":              "Onboarding Tracker",
  "policies":                "HR Policy Library",
  "risk":                    "Risk Assessments",
  "disciplinary":            "Disciplinary Cases",
  "certified-training":      "Certified Training Tracker",
  "recruitment":             "Recruitment",
  "hr-forms":                "HR Forms",
  "contracts":               "Contracts",
  "job-roles":               "Job Roles",
  "marketing":               "Marketing",
  "training":                "Training",
  "assign":                  "Assign Training",
  "certified-expiry":        "Certified Training Expiry",
  "acknowledgement":         "Training Acknowledgement",
  "staff-maintenance":       "Staff Maintenance",
  "stores":                  "Stores",
  "manage":                  "Manage Store",
  "users-access":            "Users & Access",
  "user-management":         "User Management",
  "role-configuration":      "Role Configuration",
  "access-level":            "Access Level Control",
  "store-assignment":        "Store Assignment",
  "rota-attendance":         "Rota & Attendance",
  "rota":                    "Rota & Attendance",
  "all-stores":              "All Stores Attendance",
  "absence-patterns":        "Absence Patterns",
  "store":                   "My Store",
  "reports":                 "Reports",
  "attendance":              "Attendance Report",
  "doc-expiry":              "Document Expiry Report",
  "financial-summary":       "Financial Summary",
  "order-stock":             "Order & Stock Report",
  "profile":                 "My Profile",
  "personal":                "Personal Details",
  "security":                "Login & Security",
  "notifications":           "Notifications",
  "logs":                    "Daily Logs",
  "front-staff":             "Front Staff",
  "eod-report":              "EOD Report",
  "sign-in-out":             "Sign In / Sign Out",
  "cleaning":                "Cleaning Checklist",
  "fridge-temp":             "Fridge Temp Log",
  "driver-timesheet":        "Driver Timesheet",
  "salary-timesheet":        "Salary Timesheet",
  "staff-rota":              "Staff Rota",
  "kitchen":                 "Kitchen",
  "cooking-temp-check-log":  "Cooking Temp Log",
  "cooling-method-temp-log": "Cooling Temp Log",
  "delivery-temperature-log":"Delivery Log",
  "laundry-log":             "Laundry Log",
  "users":                   "Users & Access",
  "management":              "User Management",
  "access":                  "Access Level Control",
  "roles":                   "Role Configuration",
  "business":                "Business Information",
  "company-details":         "Company Details",
  "lease-property":          "Lease & Property",
  "banking-epos":            "Banking & EPOS",
  "third-party":             "Third Party Platforms",
  "suppliers":               "Supplier Directory",
  "vehicles":                "Vehicle Management",
  "utilities":               "Utilities",
  "accountant":              "Accountant Details",
  "legal-rep":               "Legal Representation",
  "licensing":               "Licensing",
  "website-digital":         "Website & Digital",
  "maintenance":             "Maintenance Contractors",
  "visitor-logbook":         "Visitor Logbook",
  "incident":                "Incident Report",
  "hazard":                  "Hazard Log",
  "complaint":               "Complaint Log",
  "alarm-extinguisher":      "Fire Extinguisher Check",
  "emergency-lighting":      "Emergency Lighting Log",
  "equipment-maintenance":   "Equipment Maintenance Log",
}

function toLabel(segment: string): string {
  return (
    SEGMENT_MAP[segment] ??
    segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  )
}

export function Breadcrumb() {
  const pathname = usePathname()

  if (pathname === "/dashboard" || pathname === "/login") return null

  const segments = pathname.split("/").filter(Boolean)

  const raw = [
    { label: "Dashboard", href: "/dashboard" },
    ...segments.map((seg, i) => ({
      label: toLabel(seg),
      href: "/" + segments.slice(0, i + 1).join("/"),
    })),
  ]

  // Remove duplicate hrefs (e.g. /dashboard appears twice when path starts with /dashboard/)
  const seen = new Set<string>()
  const crumbs = raw.filter((c) => {
    if (seen.has(c.href)) return false
    seen.add(c.href)
    return true
  })

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-sm text-muted-foreground px-4 md:px-6 py-2.5 border-b bg-background"
    >
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
          )}
          {i === crumbs.length - 1 ? (
            <span className="text-foreground font-medium">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="hover:text-foreground transition-colors"
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  )
}
