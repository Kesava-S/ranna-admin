"use client"

import { useEffect, useState } from "react"
import { useDisciplinaryCases, useStaffRecords, CASE_TYPES, CASE_STATUSES, SEVERITY_LEVELS, type DisciplinaryCase } from "@/hooks/useHR"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { toast } from "sonner"
import {
  Plus, Search, Trash2, Eye, ArrowLeft, Save,
  AlertTriangle, Scale, ShieldAlert, CheckCircle2, Clock, XCircle,
} from "lucide-react"

const STATUS_COLORS: Record<string, string> = {
  'Open': 'bg-blue-50 text-blue-700 border-blue-200',
  'Under Investigation': 'bg-amber-50 text-amber-700 border-amber-200',
  'Hearing Scheduled': 'bg-purple-50 text-purple-700 border-purple-200',
  'Warning Issued': 'bg-orange-50 text-orange-700 border-orange-200',
  'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Dismissed': 'bg-slate-50 text-slate-600 border-slate-200',
  'Appeal': 'bg-red-50 text-red-700 border-red-200',
}

const SEVERITY_COLORS: Record<string, string> = {
  'Low': 'bg-green-50 text-green-700 border-green-200',
  'Medium': 'bg-amber-50 text-amber-700 border-amber-200',
  'High': 'bg-orange-50 text-orange-700 border-orange-200',
  'Critical': 'bg-red-50 text-red-700 border-red-200',
}

export default function DisciplinaryPage() {
  const { user } = useAuth()
  const { cases, loading, fetchCases, createCase, updateCase, deleteCase } = useDisciplinaryCases()
  const { staff, fetchStaff } = useStaffRecords()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCase, setSelectedCase] = useState<DisciplinaryCase | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DisciplinaryCase | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [form, setForm] = useState({
    user_id: "",
    case_type: "Disciplinary" as string,
    subject: "",
    description: "",
    severity: "Low" as string,
    assigned_to: "",
  })

  // Edit form (for detail view)
  const [editForm, setEditForm] = useState<Partial<DisciplinaryCase>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCases()
    fetchStaff()
  }, [fetchCases, fetchStaff])

  useEffect(() => {
    if (selectedCase) {
      setEditForm({
        status: selectedCase.status,
        severity: selectedCase.severity,
        outcome: selectedCase.outcome || "",
        description: selectedCase.description || "",
      })
    }
  }, [selectedCase])

  const filteredCases = cases.filter(c => {
    const matchesSearch = !search ||
      c.subject.toLowerCase().includes(search.toLowerCase()) ||
      (c.profiles?.full_name || "").toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const openCount = cases.filter(c => c.status === 'Open').length
  const investigatingCount = cases.filter(c => c.status === 'Under Investigation').length
  const resolvedCount = cases.filter(c => c.status === 'Resolved' || c.status === 'Dismissed').length

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.user_id || !form.subject) {
      setError("Please select a staff member and enter a subject.")
      return
    }
    setSubmitting(true)
    setError(null)

    try {
      await createCase({
        user_id: form.user_id,
        case_type: form.case_type,
        subject: form.subject,
        description: form.description || null,
        severity: form.severity,
        assigned_to: form.assigned_to || null,
      })
      toast.success("Case created")
      setModalOpen(false)
      setForm({ user_id: "", case_type: "Disciplinary", subject: "", description: "", severity: "Low", assigned_to: "" })
    } catch (err: any) {
      setError(err.message || "Failed to create case")
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveCase = async () => {
    if (!selectedCase) return
    setSaving(true)
    try {
      const updated = await updateCase(selectedCase.id, editForm)
      setSelectedCase(updated as any)
      toast.success("Case updated")
    } catch (err: any) {
      toast.error(err.message || "Failed to update case")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteCase(deleteTarget.id)
      toast.success("Case deleted")
      if (selectedCase?.id === deleteTarget.id) setSelectedCase(null)
    } catch (err: any) {
      toast.error(err.message || "Failed to delete case")
    }
    setDeleteTarget(null)
  }

  // ── Detail View ─────────────────────────────────────────────────────────
  if (selectedCase) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setSelectedCase(null)}>
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back
          </Button>
          <div>
            <h2 className="text-xl font-semibold" style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}>
              {selectedCase.subject}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className={`text-xs ${STATUS_COLORS[selectedCase.status] || ''}`}>{selectedCase.status}</Badge>
              <Badge variant="outline" className={`text-xs ${SEVERITY_COLORS[selectedCase.severity] || ''}`}>{selectedCase.severity}</Badge>
              <span className="text-xs text-muted-foreground">Case #{selectedCase.id.slice(0, 8)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="md:col-span-2 space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Case Details</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Staff Member</Label>
                    <p className="text-sm font-medium">{selectedCase.profiles?.full_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{selectedCase.profiles?.email}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Case Type</Label>
                    <p className="text-sm font-medium">{selectedCase.case_type}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Opened</Label>
                    <p className="text-sm">{new Date(selectedCase.opened_at).toLocaleDateString()}</p>
                  </div>
                  {selectedCase.resolved_at && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Resolved</Label>
                      <p className="text-sm">{new Date(selectedCase.resolved_at).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <Label htmlFor="caseDesc">Description</Label>
                  <Textarea
                    id="caseDesc"
                    rows={4}
                    value={editForm.description || ""}
                    onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="outcome">Outcome / Resolution Notes</Label>
                  <Textarea
                    id="outcome"
                    rows={3}
                    value={editForm.outcome || ""}
                    onChange={e => setEditForm(f => ({ ...f, outcome: e.target.value }))}
                    placeholder="Document the outcome of this case..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Update Status</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={editForm.status || selectedCase.status} onValueChange={v => setEditForm(f => ({ ...f, status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CASE_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Severity</Label>
                  <Select value={editForm.severity || selectedCase.severity} onValueChange={v => setEditForm(f => ({ ...f, severity: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SEVERITY_LEVELS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" onClick={handleSaveCase} disabled={saving}>
                  {saving ? "Saving..." : <><Save className="h-4 w-4 mr-2" /> Save Changes</>}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <Button variant="destructive" size="sm" className="w-full" onClick={() => setDeleteTarget(selectedCase)}>
                  <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete Case
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // ── List View ───────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader title="Disciplinary & HR Cases" description="Manage disciplinary actions, grievances, and HR investigations.">
        <Button onClick={() => { setError(null); setModalOpen(true) }}>
          <Plus className="h-4 w-4 mr-2" /> New Case
        </Button>
      </PageHeader>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-blue-500/10 flex items-center justify-center"><ShieldAlert className="h-4 w-4 text-blue-600" /></div>
              <div><p className="text-2xl font-bold">{cases.length}</p><p className="text-xs text-muted-foreground">Total Cases</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center"><Clock className="h-4 w-4 text-amber-600" /></div>
              <div><p className="text-2xl font-bold">{openCount}</p><p className="text-xs text-muted-foreground">Open</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-orange-500/10 flex items-center justify-center"><AlertTriangle className="h-4 w-4 text-orange-600" /></div>
              <div><p className="text-2xl font-bold">{investigatingCount}</p><p className="text-xs text-muted-foreground">Investigating</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/10 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>
              <div><p className="text-2xl font-bold">{resolvedCount}</p><p className="text-xs text-muted-foreground">Resolved</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center bg-muted/5">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search cases..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[200px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {CASE_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={6} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Staff Member</th>
                  <th className="px-6 py-3 font-medium">Case Type</th>
                  <th className="px-6 py-3 font-medium">Subject</th>
                  <th className="px-6 py-3 font-medium">Severity</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Opened</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCases.map(c => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium">{c.profiles?.full_name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">{c.profiles?.branch || "—"}</p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{c.case_type}</td>
                    <td className="px-6 py-4 font-medium max-w-[200px] truncate">{c.subject}</td>
                    <td className="px-6 py-4"><Badge variant="outline" className={`text-xs ${SEVERITY_COLORS[c.severity] || ''}`}>{c.severity}</Badge></td>
                    <td className="px-6 py-4"><Badge variant="outline" className={`text-xs ${STATUS_COLORS[c.status] || ''}`}>{c.status}</Badge></td>
                    <td className="px-6 py-4 text-muted-foreground text-xs">{new Date(c.opened_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => setSelectedCase(c)}>
                        <Eye className="h-3 w-3 mr-1" /> View
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-400 hover:text-red-600" onClick={() => setDeleteTarget(c)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredCases.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No cases found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create Modal */}
      <Dialog open={modalOpen} onOpenChange={o => { if (!o) setModalOpen(false) }}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>Create New Case</DialogTitle>
              <DialogDescription>Open a new disciplinary or HR case for a staff member.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {error && <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">{error}</div>}

              <div className="space-y-2">
                <Label>Staff Member *</Label>
                <Select value={form.user_id} onValueChange={v => setForm(f => ({ ...f, user_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select staff member..." /></SelectTrigger>
                  <SelectContent>
                    {staff.map(s => (
                      <SelectItem key={s.user_id} value={s.user_id}>
                        {s.full_name || s.email} {s.branch ? `(${s.branch})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Case Type *</Label>
                  <Select value={form.case_type} onValueChange={v => setForm(f => ({ ...f, case_type: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CASE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Severity</Label>
                  <Select value={form.severity} onValueChange={v => setForm(f => ({ ...f, severity: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SEVERITY_LEVELS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input id="subject" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Brief summary of the issue" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea id="desc" rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Full details of the case..." />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create Case"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={o => { if (!o) setDeleteTarget(null) }}
        onConfirm={handleDelete}
        title="Delete Case"
        description={`Permanently delete case "${deleteTarget?.subject}"? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
      />
    </div>
  )
}
