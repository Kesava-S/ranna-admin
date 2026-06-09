import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, Briefcase, User } from "lucide-react"

const ROLES = [
  {
    icon: Crown,
    name: "Owner / Admin",
    badge: "admin",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    description: "Full access to all modules across all stores.",
    permissions: [
      "View and edit all stores",
      "Manage users and roles",
      "Access all financial data",
      "View compliance and training across all branches",
      "Manage documents and policies",
      "Configure system settings",
    ],
  },
  {
    icon: Briefcase,
    name: "Manager",
    badge: "manager",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    description: "Full access within their assigned store. Limited cross-store visibility.",
    permissions: [
      "View and manage their store's staff",
      "Access compliance logs for their branch",
      "Place and review stock orders",
      "View attendance and rota for their branch",
      "Create EOD reports",
      "View documents shared to their branch",
    ],
  },
  {
    icon: User,
    name: "Staff",
    badge: "staff",
    color: "text-slate-600",
    bg: "bg-slate-50",
    border: "border-slate-200",
    description: "Limited access — can only view and submit their own records.",
    permissions: [
      "Sign in / sign out",
      "Submit daily logs and checklists",
      "View their own rota",
      "Access assigned training modules",
      "Submit HR forms (holiday, absence, expense)",
      "View notifications",
    ],
  },
]

export default function RoleConfigurationPage() {
  return (
    <div>
      <PageHeader
        title="Role Configuration"
        description="Overview of the three system roles and what each can access."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ROLES.map((role) => {
          const Icon = role.icon
          return (
            <Card key={role.name} className={`border-2 ${role.border}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${role.bg}`}>
                    <Icon className={`h-5 w-5 ${role.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-base">{role.name}</h3>
                    <Badge variant="outline" className={`text-xs ${role.color} ${role.border} ${role.bg}`}>
                      {role.badge}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{role.description}</p>
                <ul className="space-y-2">
                  {role.permissions.map((perm) => (
                    <li key={perm} className="text-sm flex items-start gap-2">
                      <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${role.bg.replace("50","500").replace("bg-","bg-")}`} />
                      {perm}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
