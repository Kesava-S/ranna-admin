"use client"

import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText } from "lucide-react"
import { formatDate } from "@/lib/utils"
import type { Staff } from "@/lib/mock-data"

export default function ContractsPage() {
  const { staff } = useMockData()
  const { user } = useAuth()
  const visible = user?.role === "admin" ? staff : staff.filter(s => s.branch === user?.branch)

  const columns: Column<Staff>[] = [
    { key: "name",          header: "Name",          sortable: true },
    { key: "branch",        header: "Branch",        sortable: true },
    { key: "role",          header: "Role",          sortable: true },
    { key: "contract_type", header: "Contract Type", sortable: true, render: row => <Badge variant="secondary">{row.contract_type}</Badge> },
    { key: "start_date",    header: "Start Date",    sortable: true, render: row => formatDate(row.start_date) },
    { key: "actions",       header: "Actions",       render: () => (
      <Button variant="outline" size="sm" className="h-7 px-2 text-xs">
        <FileText className="h-3 w-3 mr-1" /> View Contract
      </Button>
    )},
  ]

  return (
    <div>
      <PageHeader title="Staff Contracts" description="E.b — Employment contract records" />
      <DataTable data={visible} columns={columns} searchKeys={["name", "branch", "contract_type"]} />
    </div>
  )
}
