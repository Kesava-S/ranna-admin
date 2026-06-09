"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import {
  Users, UserPlus, ClipboardList, BookOpen,
  ShieldAlert, AlertTriangle, GraduationCap,
} from "lucide-react"

const CARDS = [
  {
    icon: Users,
    title: "Staff Records",
    description: "View and manage all staff profiles, contracts and personal details.",
    href: "/hr/staff-paperwork",
  },
  {
    icon: UserPlus,
    title: "Recruitment",
    description: "Track job applications and manage the hiring pipeline.",
    href: "/hr/recruitment",
  },
  {
    icon: ClipboardList,
    title: "Onboarding Tracker",
    description: "Monitor onboarding progress for new starters across all branches.",
    href: "/hr/staff-paperwork/onboarding",
  },
  {
    icon: BookOpen,
    title: "HR Policy Library",
    description: "Access and manage all HR policies and employee handbooks.",
    href: "/hr/policies",
  },
  {
    icon: ShieldAlert,
    title: "Risk Assessments",
    description: "Review and maintain risk assessment documents for all stores.",
    href: "/hr/policies/risk",
  },
  {
    icon: AlertTriangle,
    title: "Disciplinary Cases",
    description: "Manage disciplinary procedures and HR case records.",
    href: "/hr/disciplinary",
  },
  {
    icon: GraduationCap,
    title: "Certified Training Tracker",
    description: "Track externally certified training completion and renewal dates.",
    href: "/hr/certified-training",
  },
]

export default function HRPeoplePage() {
  return (
    <div>
      <PageHeader
        title="HR & People"
        description="Manage staff records, policies, recruitment and HR cases."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
