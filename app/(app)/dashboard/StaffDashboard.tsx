"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { CalendarDays, ClipboardList, Bell } from "lucide-react"

const CARDS = [
  {
    icon: CalendarDays,
    title: "My Rota",
    description: "View your weekly shift schedule assigned by your manager.",
    href: "/dashboard/rota",
  },
  {
    icon: ClipboardList,
    title: "Requests",
    description: "Submit and track leave, shift swap, and permission requests.",
    href: "/dashboard/requests",
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "View all your notifications and mark them as read.",
    href: "/dashboard/notifications",
  },
]

export function StaffDashboard({ name }: { name?: string }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard"
        description={name ? `Welcome back, ${name}.` : "Welcome back."}
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
