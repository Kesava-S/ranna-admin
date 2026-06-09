"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import {
  Users, ChefHat, UtensilsCrossed, Car,
  Briefcase, Crown, GraduationCap,
} from "lucide-react"

const CARDS = [
  {
    icon: Users,
    title: "All Staff Training",
    description: "Overview of training completion for all staff across every branch.",
    href: "/training/all-staff",
    comingSoon: true,
  },
  {
    icon: ChefHat,
    title: "Kitchen Training",
    description: "Training records and modules for kitchen and back-of-house staff.",
    href: "/training/kitchen",
    comingSoon: true,
  },
  {
    icon: UtensilsCrossed,
    title: "Front of House Training",
    description: "Training completion and modules for front-of-house staff.",
    href: "/training/front-of-house",
    comingSoon: true,
  },
  {
    icon: Car,
    title: "Driver Training",
    description: "Delivery driver training records and compliance certificates.",
    href: "/training/driver",
    comingSoon: true,
  },
  {
    icon: Briefcase,
    title: "Manager Training",
    description: "Leadership and management training records for branch managers.",
    href: "/training/manager",
    comingSoon: true,
  },
  {
    icon: Crown,
    title: "Head Chef Training",
    description: "Head chef-specific training modules and certification tracking.",
    href: "/training/head-chef",
    comingSoon: true,
  },
  {
    icon: GraduationCap,
    title: "External Certified Training",
    description: "Track externally certified courses such as food hygiene and first aid.",
    href: "/training/certified-expiry",
  },
]

export default function TrainingPage() {
  return (
    <div>
      <PageHeader
        title="Training"
        description="Manage and track training completion by staff type across all branches."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
