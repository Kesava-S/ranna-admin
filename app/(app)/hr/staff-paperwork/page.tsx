"use client"

import { useState } from "react"
import Link from "next/link"
import { Users, FileText, GraduationCap, ChevronRight } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UploadModal } from "@/components/shared/UploadModal"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"
import { TRAINING_MODULES, HR_FORM_NAMES, type Staff } from "@/lib/mock-data"

export default function StaffPaperworkPage() {
  const { user } = useAuth()
  const { staff, hrForms, trainingCompletions, updateHrFormStatus, addDocument } = useMockData()
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null)
  const [formModal, setFormModal] = useState<{ open: boolean; formId: string; formName: string } | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [formNotes, setFormNotes] = useState("")
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0])

  const visibleStaff = user?.role === "admin"
    ? staff
    : staff.filter(s => s.branch === user?.branch)

  const staffColumns: Column<Staff>[] = [
    { key: "name",     header: "Name",     sortable: true, render: row => <button onClick={() => setSelectedStaff(row)} className="font-medium text-primary hover:underline">{row.name}</button> },
    { key: "role",     header: "Role",     sortable: true, render: row => <Badge variant="secondary" className="capitalize text-xs">{row.role}</Badge> },
    { key: "branch",   header: "Branch",   sortable: true },
    { key: "contract_type", header: "Contract", sortable: true },
    {
      key: "onboarding_pct", header: "Onboarding",
      render: row => (
        <div className="space-y-1 w-28">
          <Progress value={row.onboarding_pct} className="h-1.5" />
          <span className="text-xs text-muted-foreground">{row.onboarding_pct}%</span>
        </div>
      ),
    },
    {
      key: "actions", header: "Actions",
      render: row => (
        <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => setSelectedStaff(row)}>
          <ChevronRight className="h-3 w-3 mr-1" />Profile
        </Button>
      ),
    },
  ]

  const staffForms = hrForms
  const staffCompletions = (id: string) => trainingCompletions.filter(tc => tc.staff_id === id)

  const submitHrForm = () => {
    if (!formModal) return
    updateHrFormStatus(formModal.formId, "Completed")
    toast.success(`${formModal.formName} saved`)
    setFormModal(null)
    setFormNotes("")
  }

  return (
    <div>
      <PageHeader title="E.b — Staff Paperwork" description={`${visibleStaff.length} staff members`} />

      {!selectedStaff ? (
        <DataTable
          data={visibleStaff}
          columns={staffColumns}
          emptyMessage="No staff found."
          searchKeys={["name", "branch", "role"]}
        />
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Button variant="outline" size="sm" onClick={() => setSelectedStaff(null)}>← Back</Button>
            <h2 className="font-semibold text-lg">{selectedStaff.name}</h2>
            <Badge variant="secondary" className="capitalize">{selectedStaff.role}</Badge>
          </div>

          <Tabs defaultValue="details">
            <TabsList className="mb-4">
              <TabsTrigger value="details">Personal Details</TabsTrigger>
              <TabsTrigger value="forms">HR Forms ({staffForms.length})</TabsTrigger>
              <TabsTrigger value="training">Training</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <div className="border rounded-lg p-4 bg-white grid grid-cols-2 gap-3 max-w-lg">
                {[
                  ["Name",           selectedStaff.name],
                  ["Email",          selectedStaff.email],
                  ["Role",           selectedStaff.role],
                  ["Branch",         selectedStaff.branch],
                  ["Contract",       selectedStaff.contract_type],
                  ["Start Date",     formatDate(selectedStaff.start_date)],
                  ["Training %",     `${selectedStaff.training_completion}%`],
                  ["Onboarding %",   `${selectedStaff.onboarding_pct}%`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs text-muted-foreground">{k}</p>
                    <p className="text-sm font-medium">{v}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="forms">
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Form Name</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {staffForms.map(form => (
                      <tr key={form.id} className="hover:bg-muted/20">
                        <td className="px-4 py-2.5 font-medium">{form.name}</td>
                        <td className="px-4 py-2.5"><StatusBadge status={form.status} /></td>
                        <td className="px-4 py-2.5">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => setFormModal({ open: true, formId: form.id, formName: form.name })}
                          >
                            <FileText className="h-3 w-3 mr-1" />Fill Form
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="training">
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      {["Module", "Role Target", "Completed", "Acknowledged"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {TRAINING_MODULES.map(mod => {
                      const comp = trainingCompletions.find(tc => tc.staff_id === selectedStaff.id && tc.module_id === mod.id)
                      return (
                        <tr key={mod.id} className="hover:bg-muted/20">
                          <td className="px-4 py-2.5 font-medium">{mod.title}</td>
                          <td className="px-4 py-2.5 text-xs text-muted-foreground">{mod.role_target}</td>
                          <td className="px-4 py-2.5"><StatusBadge status={comp?.completed_at ? "Completed" : "Not Started"} /></td>
                          <td className="px-4 py-2.5"><StatusBadge status={comp?.acknowledged ? "Completed" : "Not Started"} /></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="documents">
              <div className="mb-3">
                <Button size="sm" onClick={() => setUploadOpen(true)}>
                  <FileText className="h-4 w-4 mr-1" /> Upload Document
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Upload Right to Work, ID, contracts, and other personal documents here. Files are stored in memory only (demo mode).</p>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Fill Form Modal */}
      {formModal && (
        <Dialog open={formModal.open} onOpenChange={o => { if (!o) setFormModal(null) }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>{formModal.formName}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Date</Label>
                <Input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Signature (type full name)</Label>
                <Input placeholder="Full name as signature" />
              </div>
              <div className="space-y-1">
                <Label>Notes</Label>
                <Textarea rows={4} value={formNotes} onChange={e => setFormNotes(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setFormModal(null)}>Cancel</Button>
              <Button onClick={submitHrForm}>Submit Form</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <UploadModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        categories={["Right to Work", "ID", "Contract", "DBS Check", "Other"]}
        defaultBranch={selectedStaff?.branch}
        onUpload={doc => { addDocument(doc as any); toast.success("Document uploaded") }}
      />
    </div>
  )
}
