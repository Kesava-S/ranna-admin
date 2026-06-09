import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { CheckCircle2, MinusCircle, XCircle } from "lucide-react"

type Access = "full" | "limited" | "none"

interface ModuleRow {
  module: string
  admin: Access
  manager: Access
  staff: Access
}

const MODULES: ModuleRow[] = [
  { module: "Dashboard",        admin: "full",    manager: "full",    staff: "none"    },
  { module: "Document Vault",   admin: "full",    manager: "limited", staff: "none"    },
  { module: "Compliance",       admin: "full",    manager: "full",    staff: "none"    },
  { module: "Stock & Orders",   admin: "full",    manager: "full",    staff: "none"    },
  { module: "Finance",          admin: "full",    manager: "none",    staff: "none"    },
  { module: "HR & People",      admin: "full",    manager: "limited", staff: "none"    },
  { module: "Marketing",        admin: "full",    manager: "none",    staff: "none"    },
  { module: "Training",         admin: "full",    manager: "limited", staff: "limited" },
  { module: "Staff Maintenance",admin: "full",    manager: "none",    staff: "none"    },
  { module: "Reports",          admin: "full",    manager: "limited", staff: "none"    },
  { module: "Daily Logs",       admin: "full",    manager: "full",    staff: "full"    },
  { module: "My Shift",         admin: "none",    manager: "none",    staff: "full"    },
  { module: "My Forms",         admin: "none",    manager: "none",    staff: "full"    },
  { module: "My Profile",       admin: "full",    manager: "full",    staff: "full"    },
]

function AccessIcon({ level }: { level: Access }) {
  if (level === "full") return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  if (level === "limited") return <MinusCircle className="h-4 w-4 text-amber-500" />
  return <XCircle className="h-4 w-4 text-slate-300" />
}

function AccessLabel({ level }: { level: Access }) {
  const labels: Record<Access, string> = { full: "Full Access", limited: "View Only", none: "No Access" }
  return (
    <div className="flex items-center gap-2">
      <AccessIcon level={level} />
      <span className="text-sm">{labels[level]}</span>
    </div>
  )
}

export default function AccessLevelPage() {
  return (
    <div>
      <PageHeader
        title="Access Level Control"
        description="Module-level permission matrix across all roles."
      />
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-48">Module</TableHead>
              <TableHead>Owner / Admin</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead>Staff</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MODULES.map((row) => (
              <TableRow key={row.module}>
                <TableCell className="font-medium">{row.module}</TableCell>
                <TableCell><AccessLabel level={row.admin} /></TableCell>
                <TableCell><AccessLabel level={row.manager} /></TableCell>
                <TableCell><AccessLabel level={row.staff} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
