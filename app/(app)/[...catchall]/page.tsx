"use client"

import { useParams } from "next/navigation"

export const dynamic = "force-dynamic"

const TITLE_MAP: Record<string, string> = {
  "stores/all": "All Stores",
  "stores/edit": "Add / Edit Store",
  "stores/onboarding": "New Store Onboarding",
  "documents/expiry-tracker": "Expiry Tracker",
  "documents/by-store": "Documents by Store",
  "documents/by-category": "Documents by Category",
  "business/lease-property": "Lease & Property",
  "business/banking-epos": "Banking & EPOS",
  "business/third-party": "Third Party Platforms",
  "business/legal-rep": "Legal Representation",
  "business/website-digital": "Website & Digital",
  "compliance/annual-policy": "Annual Policy Review",
  "compliance/cross-store": "Cross-Store Status",
  "compliance/renewal-tracker": "Certificate Renewal Tracker",
  "hr/recruitment": "Recruitment",
  "hr/disciplinary": "Disciplinary & HR Cases",
  "hr/certified-training": "Certified Training Tracker",
  "rota/all-stores": "All Stores Attendance",
  "rota/cross-store": "Cross-Store Timesheets",
  "rota/absence-patterns": "Absence Patterns",
  "stock/supplier-patterns": "Supplier Patterns",
  "finance/payroll": "Payroll Overview",
  "finance/expense": "Expense Management",
  "finance/reports": "Financial Reports",
  "marketing/promotions": "Promotions Management",
  "marketing/letterheads": "Letterheads & Pamphlets",
  "training/certified-expiry": "Certified Training Expiry",
  "training/assign": "Assign Training",
  "users/management": "User Management",
  "users/roles": "Role Configuration",
  "users/access": "Access Level Control",
  "users/store-assignment": "Store Assignment",
  "reports/compliance": "Compliance Report",
  "reports/attendance": "Attendance Report",
  "reports/training": "Training Completion Report",
  "reports/doc-expiry": "Document Expiry Report",
  "reports/financial-summary": "Financial Summary",
  "reports/order-stock": "Order & Stock Report",
  "profile/personal": "Personal Details",
  "profile/security": "Login & Security",
  "profile/notifications": "Notification Preferences"
}

export default function CatchAllPage() {
  const params = useParams()
  const segments = params?.catchall
  const path = Array.isArray(segments) ? segments.join("/") : ""
  
  const title = TITLE_MAP[path] || (segments ? segments[segments.length - 1].replace(/-/g, " ") : "Placeholder Page")

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-4">
      <h1 className="text-3xl font-bold tracking-tight capitalize">{title}</h1>
      <p className="text-muted-foreground text-sm">
        This is a placeholder page for the {title} module.
      </p>
    </div>
  )
}
