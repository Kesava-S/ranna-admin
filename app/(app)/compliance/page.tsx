"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { CalendarCheck, FileCheck, Flame, GitBranch, BadgeCheck } from "lucide-react"

const CARDS = [
  {
    icon: CalendarCheck,
    title: "Compliance Calendar",
    description: "View upcoming compliance tasks and scheduled checks across all stores.",
    href: "/compliance/calendar",
  },
  {
    icon: FileCheck,
    title: "Annual Policy Review",
    description: "Track and manage annual policy review cycles and sign-offs.",
    href: "/compliance/annual-policy",
  },
  {
    icon: Flame,
    title: "Fire Drill Log",
    description: "Record and review fire drill exercises conducted at each branch.",
    href: "/compliance/fire-drills",
  },
  {
    icon: GitBranch,
    title: "Cross-Store Status",
    description: "View compliance status across all branches in a single overview.",
    href: "/compliance/cross-store",
  },
  {
    icon: BadgeCheck,
    title: "Certificate Renewal Tracker",
    description: "Monitor certificate expiry dates and renewal progress across the group.",
    href: "/compliance/renewal-tracker",
  },
]

export default function CompliancePage() {
  return (
    <div>
      <PageHeader
        title="Compliance"
        description="Manage compliance tasks, fire drills, certificates and policy reviews."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
