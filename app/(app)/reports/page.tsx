"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { ShieldCheck, Users, GraduationCap, FileWarning, DollarSign, ShoppingCart } from "lucide-react"

const CARDS = [
  {
    icon: ShieldCheck,
    title: "Compliance Report",
    description: "Overview of compliance status and outstanding actions across all stores.",
    href: "/reports/compliance",
  },
  {
    icon: Users,
    title: "Attendance Report",
    description: "Staff attendance summary, patterns and hours worked by branch.",
    href: "/reports/attendance",
  },
  {
    icon: GraduationCap,
    title: "Training Completion",
    description: "Training completion rates and outstanding modules by staff type.",
    href: "/reports/training",
  },
  {
    icon: FileWarning,
    title: "Document Expiry Report",
    description: "All documents and certificates approaching or past their expiry date.",
    href: "/reports/doc-expiry",
  },
  {
    icon: DollarSign,
    title: "Financial Summary",
    description: "High-level financial overview across all branches.",
    href: "/reports/financial-summary",
  },
  {
    icon: ShoppingCart,
    title: "Order & Stock Report",
    description: "Summary of stock orders, deliveries and supplier activity.",
    href: "/reports/order-stock",
  },
]

export default function ReportsPage() {
  return (
    <div>
      <PageHeader
        title="Reports"
        description="Access detailed reports across compliance, attendance, training, finance and more."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
