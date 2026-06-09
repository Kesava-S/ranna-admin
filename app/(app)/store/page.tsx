"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { FileText, ClipboardCheck, BookOpen, Users, LayoutDashboard } from "lucide-react"

const CARDS = [
  {
    icon: FileText,
    title: "EOD Reports",
    description: "View and submit End of Day reports for your branch.",
    href: "/logs/front-staff/eod-report",
  },
  {
    icon: BookOpen,
    title: "Visitor Logbook",
    description: "View and manage the visitor sign-in logbook for your branch.",
    href: "/logs/compliance/visitor-logbook",
  },
  {
    icon: Users,
    title: "Live Staff Attendance",
    description: "See which staff members are currently clocked in.",
    href: "/store/live-attendance",
    comingSoon: true,
  },
  {
    icon: ClipboardCheck,
    title: "Today's Checklists",
    description: "View the status of today's opening and closing checklists.",
    href: "/store/todays-checklists",
    comingSoon: true,
  },
  {
    icon: LayoutDashboard,
    title: "Daily Log Summary",
    description: "Summarised view of all daily logs submitted today.",
    href: "/store/daily-log-summary",
    comingSoon: true,
  },
]

export default function MyStorePage() {
  return (
    <div>
      <PageHeader
        title="My Store"
        description="Overview and management tools for your branch."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
