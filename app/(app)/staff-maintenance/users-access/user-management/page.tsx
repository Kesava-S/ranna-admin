"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { createClient } from "@/lib/supabase/client"
import { Edit2, UserX } from "lucide-react"

interface Profile {
  user_id: string
  full_name: string | null
  email: string | null
  role: string | null
  branch: string | null
  status?: string
}

const ROLE_COLORS: Record<string, string> = {
  admin:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  owner:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  manager: "bg-blue-50 text-blue-700 border-blue-200",
  staff:   "bg-slate-50 text-slate-600 border-slate-200",
}

export default function UserManagementPage() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from("profiles")
      .select("user_id, full_name, email, role, branch")
      .then(({ data }) => {
        setProfiles(data ?? [])
        setLoading(false)
      })
  }, [])

  return (
    <div>
      <PageHeader
        title="User Management"
        description="View all users, edit their roles, or deactivate accounts."
      />
      {loading ? (
        <TableSkeleton />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                profiles.map((p) => (
                  <TableRow key={p.user_id}>
                    <TableCell className="font-medium">{p.full_name || "—"}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{p.email || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={ROLE_COLORS[p.role ?? "staff"] ?? ROLE_COLORS.staff}
                      >
                        {p.role ?? "staff"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{p.branch || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">
                        Active
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" className="h-8 gap-1.5">
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit Role
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-destructive hover:text-destructive">
                          <UserX className="h-3.5 w-3.5" />
                          Deactivate
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
