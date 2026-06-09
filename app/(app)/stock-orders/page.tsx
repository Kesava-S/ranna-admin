"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { CalendarDays, Calendar, CalendarRange, Repeat } from "lucide-react"

const CARDS = [
  {
    icon: CalendarDays,
    title: "Weekly Orders",
    description: "Place and review weekly stock orders for all branches.",
    href: "/stock-orders/weekly",
    comingSoon: true,
  },
  {
    icon: Calendar,
    title: "Fortnightly Orders",
    description: "Manage fortnightly bulk orders and supplier confirmations.",
    href: "/stock-orders/fortnightly",
    comingSoon: true,
  },
  {
    icon: CalendarRange,
    title: "Quarterly Orders",
    description: "Plan and track quarterly procurement across all stores.",
    href: "/stock-orders/quarterly",
    comingSoon: true,
  },
  {
    icon: Repeat,
    title: "Annual Orders",
    description: "Manage annual contracts and large-scale supplier orders.",
    href: "/stock-orders/annual",
    comingSoon: true,
  },
]

export default function StockOrdersPage() {
  return (
    <div>
      <PageHeader
        title="Stock & Orders"
        description="Manage stock orders by frequency — weekly, fortnightly, quarterly and annual."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
