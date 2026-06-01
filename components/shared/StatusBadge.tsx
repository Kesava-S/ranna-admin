import { Badge } from "@/components/ui/badge"
import { statusToVariant } from "@/lib/utils"

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant={statusToVariant(status)} className={className}>
      {status}
    </Badge>
  )
}
