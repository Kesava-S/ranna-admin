"use client"

import { useRouter } from "next/navigation"
import { type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface SectionCardProps {
  icon: LucideIcon
  title: string
  description: string
  href?: string
  comingSoon?: boolean
  className?: string
}

export function SectionCard({
  icon: Icon,
  title,
  description,
  href,
  comingSoon,
  className,
}: SectionCardProps) {
  const router = useRouter()

  if (comingSoon || !href) {
    return (
      <div
        className={cn(
          "rounded-xl border bg-card p-6 opacity-60 cursor-not-allowed select-none",
          className
        )}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted shrink-0">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-base">{title}</h3>
          </div>
          <Badge variant="secondary" className="text-xs shrink-0 mt-0.5">
            Coming Soon
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    )
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={(e) => e.key === "Enter" && router.push(href)}
      className={cn(
        "cursor-pointer rounded-xl border bg-card p-6",
        "hover:shadow-md hover:border-primary transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className
      )}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-lg bg-primary/10 shrink-0">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <h3 className="font-semibold text-base">{title}</h3>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}
