"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { Users, Layers, Lock, Store } from "lucide-react"

const CARDS = [
  {
    icon: Users,
    title: "User Management",
    description: "View and manage all user accounts, edit roles and deactivate users.",
    href: "/staff-maintenance/users-access/user-management",
  },
  {
    icon: Layers,
    title: "Role Configuration",
    description: "Define and review what each role (Owner, Manager, Staff) can access.",
    href: "/staff-maintenance/users-access/role-configuration",
  },
  {
    icon: Lock,
    title: "Access Level Control",
    description: "Set module-level permissions for each role across the platform.",
    href: "/staff-maintenance/users-access/access-level",
  },
  {
    icon: Store,
    title: "Store Assignment",
    description: "Assign staff members to specific branches or reassign between stores.",
    href: "/staff-maintenance/users-access/store-assignment",
  },
]

export default function UsersAccessPage() {
  return (
    <div>
      <PageHeader
        title="Users & Access"
        description="Manage user accounts, roles, and permissions across the organisation."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
