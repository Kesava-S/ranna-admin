"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { Upload, Clock, Building2, Tag } from "lucide-react"

const CARDS = [
  {
    icon: Upload,
    title: "Upload Documents",
    description: "Upload and manage store documents, certificates and compliance files.",
    href: "/documents",
  },
  {
    icon: Clock,
    title: "Expiry Tracker",
    description: "Monitor upcoming document and certificate expiry dates across all stores.",
    href: "/documents/expiry-tracker",
  },
  {
    icon: Building2,
    title: "Documents by Store",
    description: "Browse and filter all documents organised by restaurant branch.",
    href: "/documents/by-store",
  },
  {
    icon: Tag,
    title: "Documents by Category",
    description: "Browse all documents grouped by category such as HR, Compliance, or Finance.",
    href: "/documents/by-category",
  },
]

export default function DocumentVaultPage() {
  return (
    <div>
      <PageHeader
        title="Document Vault"
        description="Upload, manage and track all documents across the organisation."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => (
          <SectionCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  )
}
