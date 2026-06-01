"use client"

import { useState } from "react"
import { Loader2, CheckCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { formatDate, todayISO } from "@/lib/utils"

interface LogFormWrapperProps {
  title: string
  formType: string
  children: React.ReactNode
  onSubmit: (onSuccess: () => void) => void
  submitting: boolean
}

export function LogFormWrapper({ title, formType, children, onSubmit, submitting }: LogFormWrapperProps) {
  const { logs } = useMockData()
  const { user } = useAuth()

  const history = logs
    .filter(l => l.form_type === formType && (user?.role === "admin" || l.branch === user?.branch))
    .slice(0, 10)

  const columns: Column<typeof history[number]>[] = [
    { key: "date",         header: "Date",        sortable: true },
    { key: "branch",       header: "Branch",      sortable: true },
    { key: "submitted_by", header: "Submitted By" },
    {
      key: "data", header: "Summary",
      render: row => (
        <span className="text-xs text-muted-foreground">
          {Object.entries(row.data ?? {}).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(" · ")}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {children}
            <Button
              type="button"
              onClick={() => onSubmit(() => {})}
              disabled={submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
              Submit Log
            </Button>
          </div>
        </CardContent>
      </Card>

      {history.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3">Recent Submissions</h3>
          <DataTable data={history} columns={columns} searchable={false} emptyMessage="No previous submissions." />
        </div>
      )}
    </div>
  )
}
