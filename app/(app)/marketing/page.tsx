"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { FolderOpen, Tag, FileText } from "lucide-react"

const CARDS = [
  {
    icon: FolderOpen,
    title: "Materials Library",
    description: "Browse and download all brand assets, logos and marketing materials.",
    href: "/marketing/library",
    comingSoon: true,
  },
  {
    icon: Tag,
    title: "Promotions Management",
    description: "Plan, review and manage promotional campaigns across branches.",
    href: "/marketing/promotions",
    comingSoon: true,
  },
  {
    icon: FileText,
    title: "Letterheads & Pamphlets",
    description: "Access official letterheads, leaflets and printed collateral templates.",
    href: "/marketing/letterheads",
    comingSoon: true,
  },
]

export default function MarketingPage() {
  return (
    <div>
      <PageHeader
        title="Marketing"
        description="Manage brand materials, promotions and print assets across the group."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
