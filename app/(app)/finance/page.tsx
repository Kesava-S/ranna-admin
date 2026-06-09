"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { LayoutDashboard, Users, CreditCard, BarChart3 } from "lucide-react"

const CARDS = [
  {
    icon: LayoutDashboard,
    title: "Finance Dashboard",
    description: "Consolidated view of sales, VAT, platform payouts, cash reconciliation and financial documents.",
    href: "/finance/dashboard",
  },
  {
    icon: Users,
    title: "Payroll Overview",
    description: "Review payroll summaries, salary records and staff payment history.",
    href: "/finance/payroll",
    comingSoon: true,
  },
  {
    icon: CreditCard,
    title: "Expense Management",
    description: "Track and manage business expenses, supplier invoices and receipts.",
    href: "/finance/expense",
    comingSoon: true,
  },
  {
    icon: BarChart3,
    title: "Financial Reports",
    description: "Generate and export financial reports across all branches and periods.",
    href: "/finance/reports",
    comingSoon: true,
  },
]

export default function FinancePage() {
  return (
    <div>
      <PageHeader
        title="Finance"
        description="Manage financial records, payroll, expenses and reporting across the organisation."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
