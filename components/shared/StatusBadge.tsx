import { Badge } from "@/components/ui/badge"
import { getExpiryStatus } from "@/lib/utils"

interface ExpiryBadgeProps {
  expiryDate: string | null | undefined
}

export function ExpiryBadge({ expiryDate }: ExpiryBadgeProps) {
  const status = getExpiryStatus(expiryDate)
  if (status === "expired") return <Badge variant="danger">Expired</Badge>
  if (status === "expiring") return <Badge variant="warning">Expiring Soon</Badge>
  return <Badge variant="success">Valid</Badge>
}

interface ComplianceStatusBadgeProps {
  status: "compliant" | "due_soon" | "overdue"
}

export function ComplianceStatusBadge({ status }: ComplianceStatusBadgeProps) {
  if (status === "overdue") return <Badge variant="danger">Overdue</Badge>
  if (status === "due_soon") return <Badge variant="warning">Due Soon</Badge>
  return <Badge variant="success">Compliant</Badge>
}

interface FormStatusBadgeProps {
  status: "not_started" | "in_progress" | "completed" | "signed"
}

export function FormStatusBadge({ status }: FormStatusBadgeProps) {
  const map = {
    not_started: { label: "Not Started", variant: "secondary" as const },
    in_progress: { label: "In Progress", variant: "warning" as const },
    completed: { label: "Completed", variant: "info" as const },
    signed: { label: "Signed", variant: "success" as const },
  }
  const { label, variant } = map[status]
  return <Badge variant={variant}>{label}</Badge>
}

interface RoleBadgeProps {
  role: "admin" | "manager" | "staff"
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const map = {
    admin: { label: "Admin", variant: "default" as const },
    manager: { label: "Manager", variant: "info" as const },
    staff: { label: "Staff", variant: "secondary" as const },
  }
  const { label, variant } = map[role]
  return <Badge variant={variant}>{label}</Badge>
}
