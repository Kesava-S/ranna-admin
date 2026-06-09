"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { CalendarDays, Clock, ClipboardList } from "lucide-react"

const CARDS = [
  {
    icon: CalendarDays,
    title: "Weekly Rota",
    description: "Plan and publish the weekly staff rota for your branch.",
    href: "/rota/weekly",
    comingSoon: true,
  },
  {
    icon: Clock,
    title: "Timesheet Overview",
    description: "Review staff timesheets and hours worked for the current period.",
    href: "/logs/front-staff/salary-timesheet",
  },
  {
    icon: ClipboardList,
    title: "Sign In / Out History",
    description: "View a log of all staff sign-in and sign-out activity.",
    href: "/rota/history",
    comingSoon: true,
  },
]

export default function RotaPage() {
  return (
    <div>
      <PageHeader
        title="Rota & Attendance"
        description="Manage staff rotas, timesheets and attendance records."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
