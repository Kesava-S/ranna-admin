"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { Building2, ShieldCheck, CalendarClock } from "lucide-react"

const CARDS = [
  {
    icon: Building2,
    title: "Stores",
    description: "Manage all restaurant branches, view branch details and assigned managers.",
    href: "/staff-maintenance/stores",
  },
  {
    icon: ShieldCheck,
    title: "Users & Access",
    description: "Manage user accounts, roles, permissions and store assignments.",
    href: "/staff-maintenance/users-access",
  },
  {
    icon: CalendarClock,
    title: "Rota & Attendance",
    description: "View attendance records across all stores and monitor staff timesheets.",
    href: "/staff-maintenance/rota-attendance",
  },
]

export default function StaffMaintenancePage() {
  return (
    <div>
      <PageHeader
        title="Staff Maintenance"
        description="Manage stores, user accounts, and attendance across the organisation."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
