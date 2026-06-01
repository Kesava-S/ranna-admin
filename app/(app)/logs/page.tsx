"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_LOGS } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatDateTime } from "@/lib/utils"
import { ClipboardList, Plus } from "lucide-react"
import { toast } from "sonner"

const FORM_TYPES = [
  "Fridge & Freezer Temperature Log", "Fire Extinguisher Check", "Opening & Closing Checklist",
  "EOD Report", "Visitor Sign-In Log", "Accident & Incident Report",
  "Cleaning Log - Front", "Cleaning Log - Kitchen", "Delivery Checklist", "Cooking Temp Log",
]

interface FormField { label: string; key: string; type: "text" | "number" | "select" | "textarea"; options?: string[] }

const FORM_CONFIGS: Record<string, FormField[]> = {
  "Fridge & Freezer Temperature Log": [
    { label: "Unit Name", key: "unit_name", type: "text" },
    { label: "Temperature (°C)", key: "temperature", type: "number" },
    { label: "Initials", key: "initials", type: "text" },
  ],
  "Fire Extinguisher Check": [
    { label: "Location", key: "location", type: "text" },
    { label: "Pressure OK?", key: "pressure_ok", type: "select", options: ["Yes", "No"] },
    { label: "Pin in place?", key: "pin_ok", type: "select", options: ["Yes", "No"] },
    { label: "Tampered / Damaged?", key: "tampered", type: "select", options: ["No", "Yes"] },
    { label: "Initials", key: "initials", type: "text" },
  ],
  "Opening & Closing Checklist": [
    { label: "Checklist Type", key: "type", type: "select", options: ["Opening", "Closing"] },
    { label: "All doors secured?", key: "doors_secured", type: "select", options: ["Yes", "No", "N/A"] },
    { label: "Alarm checked?", key: "alarm_checked", type: "select", options: ["Yes", "No", "N/A"] },
    { label: "Fridges at temp?", key: "fridges_temp", type: "select", options: ["Yes", "No", "N/A"] },
    { label: "Cash secured?", key: "cash_secured", type: "select", options: ["Yes", "No", "N/A"] },
    { label: "Notes", key: "notes", type: "textarea" },
  ],
  "EOD Report": [
    { label: "Cash in till (£)", key: "cash_till", type: "number" },
    { label: "Staff on shift", key: "staff_on_shift", type: "text" },
    { label: "Issues / incidents", key: "issues", type: "textarea" },
    { label: "Manager sign-off", key: "manager_signoff", type: "text" },
  ],
  "Accident & Incident Report": [
    { label: "Person involved", key: "person_involved", type: "text" },
    { label: "Nature of incident", key: "description", type: "textarea" },
    { label: "Action taken", key: "action_taken", type: "textarea" },
    { label: "Reported to manager?", key: "reported", type: "select", options: ["Yes", "No"] },
  ],
  "Cleaning Log - Front": [
    { label: "Area cleaned", key: "area", type: "text" },
    { label: "Frequency", key: "frequency", type: "select", options: ["Daily", "Weekly", "Monthly"] },
    { label: "Completed?", key: "completed", type: "select", options: ["Yes", "No", "Partial"] },
    { label: "Initials", key: "initials", type: "text" },
  ],
  "Cleaning Log - Kitchen": [
    { label: "Area cleaned", key: "area", type: "text" },
    { label: "Frequency", key: "frequency", type: "select", options: ["Daily", "Weekly", "Monthly"] },
    { label: "Completed?", key: "completed", type: "select", options: ["Yes", "No", "Partial"] },
    { label: "Sanitiser used", key: "sanitiser", type: "text" },
    { label: "Initials", key: "initials", type: "text" },
  ],
  "Delivery Checklist": [
    { label: "Supplier", key: "supplier", type: "text" },
    { label: "Items delivered", key: "items", type: "textarea" },
    { label: "Temperature on arrival (°C)", key: "temperature", type: "number" },
    { label: "Accepted?", key: "accepted", type: "select", options: ["Yes", "No — Returned"] },
    { label: "Initials", key: "initials", type: "text" },
  ],
  "Cooking Temp Log": [
    { label: "Dish / Item", key: "dish", type: "text" },
    { label: "Internal temp (°C)", key: "temperature", type: "number" },
    { label: "Time", key: "time", type: "text" },
    { label: "Initials", key: "initials", type: "text" },
  ],
}

export default function LogsPage() {
  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedFormType, setSelectedFormType] = useState("")
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [viewLog, setViewLog] = useState<any | null>(null)

  useEffect(() => { if (user) fetchLogs() }, [user, selectedBranch])

  const fetchLogs = async () => {
    setLoading(true)
    if (USE_MOCK) { setLogs(MOCK_LOGS); setLoading(false); return }
    const supabase = createClient()
    let query = supabase.from("log_entries").select("*, branches(name), users(name)").order("submitted_at", { ascending: false }).limit(100)
    if (user?.role !== "admin") query = query.eq("branch_id", selectedBranch?.id || "")
    const { data } = await query
    setLogs(data || [])
    setLoading(false)
  }

  const submitLog = async () => {
    if (!selectedFormType) { toast.error("Select a form type"); return }
    if (!selectedBranch) { toast.error("No branch selected"); return }
    setSubmitting(true)
    if (USE_MOCK) {
      const newLog = { id: `l${Date.now()}`, branch_id: selectedBranch.id, form_type: selectedFormType, submitted_by: user!.id, data: { ...formValues, submitted_by_name: user?.name, branch: selectedBranch.name }, submitted_at: new Date().toISOString(), branches: { name: selectedBranch.name }, users: { name: user?.name } }
      setLogs((prev) => [newLog, ...prev])
      toast.success("Log submitted"); setShowForm(false); setFormValues({}); setSelectedFormType(""); setSubmitting(false); return
    }
    const supabase = createClient()
    await supabase.from("log_entries").insert({ branch_id: selectedBranch.id, form_type: selectedFormType, submitted_by: user!.id, data: { ...formValues, submitted_by_name: user?.name, branch: selectedBranch.name } })
    toast.success("Log submitted"); setShowForm(false); setFormValues({}); setSelectedFormType(""); fetchLogs(); setSubmitting(false)
  }

  const fields = FORM_CONFIGS[selectedFormType] || []

  return (
    <div>
      <PageHeader title="Digital Log Forms" description="Submit and review operational log forms for your branch">
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> New Log Entry</Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          : logs.length === 0 ? <EmptyState icon={ClipboardList} title="No log entries yet" description="Submit your first log form using the button above." />
          : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Form Type</TableHead>
                  <TableHead className="hidden md:table-cell">Branch</TableHead>
                  <TableHead className="hidden sm:table-cell">Submitted By</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium text-sm">{log.form_type}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{log.branches?.name || "—"}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{log.users?.name || "—"}</TableCell>
                    <TableCell className="text-sm">{formatDateTime(log.submitted_at)}</TableCell>
                    <TableCell><Button size="sm" variant="outline" onClick={() => setViewLog(log)}>View</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>New Log Entry</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Form Type</Label>
              <Select value={selectedFormType} onValueChange={(v) => { setSelectedFormType(v); setFormValues({}) }}>
                <SelectTrigger><SelectValue placeholder="Select form type..." /></SelectTrigger>
                <SelectContent>{FORM_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {selectedFormType && (
              <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                <p><span className="font-medium">Branch:</span> {selectedBranch?.name}</p>
                <p><span className="font-medium">Submitted by:</span> {user?.name}</p>
                <p><span className="font-medium">Date/Time:</span> {new Date().toLocaleString("en-GB")}</p>
              </div>
            )}
            {fields.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label>{field.label}</Label>
                {field.type === "select" ? (
                  <Select onValueChange={(v) => setFormValues((p) => ({ ...p, [field.key]: v }))}>
                    <SelectTrigger><SelectValue placeholder={`Select...`} /></SelectTrigger>
                    <SelectContent>{field.options?.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                  </Select>
                ) : field.type === "textarea" ? (
                  <Textarea rows={3} placeholder={field.label} value={formValues[field.key] || ""} onChange={(e) => setFormValues((p) => ({ ...p, [field.key]: e.target.value }))} />
                ) : (
                  <Input type={field.type} placeholder={field.label} value={formValues[field.key] || ""} onChange={(e) => setFormValues((p) => ({ ...p, [field.key]: e.target.value }))} />
                )}
              </div>
            ))}
            {selectedFormType && (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button className="flex-1" onClick={submitLog} disabled={submitting}>{submitting ? "Submitting..." : "Submit Log"}</Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewLog} onOpenChange={(o) => !o && setViewLog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{viewLog?.form_type}</DialogTitle></DialogHeader>
          {viewLog && (
            <div className="space-y-3">
              <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                <p><span className="font-medium">Submitted:</span> {formatDateTime(viewLog.submitted_at)}</p>
                <p><span className="font-medium">By:</span> {viewLog.users?.name}</p>
                <p><span className="font-medium">Branch:</span> {viewLog.branches?.name}</p>
              </div>
              <div className="space-y-2">
                {Object.entries(viewLog.data as Record<string, unknown>).filter(([k]) => !["submitted_by_name", "branch"].includes(k)).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-sm border-b pb-2 last:border-0">
                    <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}</span>
                    <span className="font-medium">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
