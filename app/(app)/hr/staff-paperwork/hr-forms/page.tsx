"use client"

import { useState } from "react"
import { FileText } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { todayISO } from "@/lib/utils"
import type { HRFormStatus } from "@/lib/mock-data"

type HRForm = { id: string; name: string; status: HRFormStatus }

export default function HRFormsPage() {
  const { hrForms, updateHrFormStatus } = useMockData()
  const [modal, setModal] = useState<HRForm | null>(null)
  const [notes, setNotes] = useState("")
  const [date, setDate] = useState(todayISO())

  const columns = [
    { key: "name",   header: "Form Name", sortable: true, render: (row: HRForm) => <span className="font-medium">{row.name}</span> },
    { key: "status", header: "Status",    render: (row: HRForm) => <StatusBadge status={row.status} /> },
    {
      key: "actions", header: "Actions",
      render: (row: HRForm) => (
        <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => { setModal(row); setNotes(""); setDate(todayISO()) }}>
          <FileText className="h-3 w-3 mr-1" /> Fill Form
        </Button>
      ),
    },
  ] as const

  const handleSubmit = () => {
    if (!modal) return
    updateHrFormStatus(modal.id, "Completed")
    toast.success(`${modal.name} completed`)
    setModal(null)
  }

  const counts = {
    total:       hrForms.length,
    completed:   hrForms.filter(f => f.status === "Completed").length,
    in_progress: hrForms.filter(f => f.status === "In Progress").length,
    not_started: hrForms.filter(f => f.status === "Not Started").length,
  }

  return (
    <div>
      <PageHeader title="HR Forms (49)" description="E.b — Complete set of HR paperwork" />

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Completed",   value: counts.completed,   color: "text-green-600" },
          { label: "In Progress", value: counts.in_progress, color: "text-amber-600" },
          { label: "Not Started", value: counts.not_started, color: "text-slate-500" },
        ].map(s => (
          <div key={s.label} className="border rounded-lg p-4 text-center bg-white">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <DataTable data={hrForms} columns={columns as any} searchKeys={["name", "status"]} />

      {modal && (
        <Dialog open={!!modal} onOpenChange={o => { if (!o) setModal(null) }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>{modal.name}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
              <div className="space-y-1"><Label>Signature (type full name)</Label><Input placeholder="Full name as signature" /></div>
              <div className="space-y-1"><Label>Notes</Label><Textarea rows={4} value={notes} onChange={e => setNotes(e.target.value)} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={handleSubmit}>Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
