"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { FormStatusBadge } from "@/components/shared/StatusBadge"
import { formatDate } from "@/lib/utils"
import { Users, Plus, FileText, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { StaffProfile, HrForm } from "@/types/database"

const HR_FORMS = [
  "Job Application Form",
  "Offer Letter",
  "Employment Contract (0 Hour)",
  "Handbook Acknowledgement",
  "Personal Information Form",
  "Holiday Leave Request",
  "Absence Notification",
  "Return to Work Interview",
  "Disciplinary Outcome",
  "Exit Checklist",
]

const staffSchema = z.object({
  user_id: z.string().min(1, "User required"),
  branch_id: z.string().min(1, "Branch required"),
  role_title: z.string().min(1, "Role title required"),
  contract_type: z.string().min(1, "Contract type required"),
  start_date: z.string().min(1, "Start date required"),
})

type StaffForm = z.infer<typeof staffSchema>

export default function HRPage() {
  const { user } = useAuth()
  const { selectedBranch, branches } = useBranch()
  const [staff, setStaff] = useState<StaffProfile[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [hrForms, setHrForms] = useState<HrForm[]>([])
  const [selectedStaff, setSelectedStaff] = useState<StaffProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddStaff, setShowAddStaff] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [selectedFormName, setSelectedFormName] = useState("")
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<StaffForm>({
    resolver: zodResolver(staffSchema),
  })

  useEffect(() => { if (user) fetchData() }, [user, selectedBranch])

  const fetchData = async () => {
    setLoading(true)
    let staffQuery = supabase.from("staff_profiles").select("*, users(name, email, role), branches(name)").order("users(name)")
    if (user?.role !== "admin") staffQuery = staffQuery.eq("branch_id", selectedBranch?.id || "")
    const { data: staffData } = await staffQuery
    setStaff(staffData || [])

    const { data: usersData } = await supabase.from("users").select("id, name, email").order("name")
    setUsers(usersData || [])
    setLoading(false)
  }

  const fetchHrForms = async (staffId: string) => {
    const { data } = await supabase.from("hr_forms").select("*").eq("staff_id", staffId)
    setHrForms(data || [])
  }

  const onAddStaff = async (data: StaffForm) => {
    setSaving(true)
    const { error } = await supabase.from("staff_profiles").insert({ ...data, documents: {} })
    if (error) toast.error("Failed to add staff profile")
    else { toast.success("Staff profile created"); setShowAddStaff(false); reset(); fetchData() }
    setSaving(false)
  }

  const submitHrForm = async () => {
    if (!selectedStaff || !selectedFormName) return
    setSaving(true)
    const existing = hrForms.find((f) => f.form_name === selectedFormName)
    if (existing) {
      await supabase.from("hr_forms").update({ form_data: formData, status: "in_progress" }).eq("id", existing.id)
    } else {
      await supabase.from("hr_forms").insert({
        staff_id: selectedStaff.id,
        form_name: selectedFormName,
        form_data: formData,
        status: "in_progress",
        signed: false,
      })
    }
    toast.success("HR form saved")
    setShowForm(false)
    setFormData({})
    fetchHrForms(selectedStaff.id)
    setSaving(false)
  }

  const markFormSigned = async (formId: string) => {
    await supabase.from("hr_forms").update({ signed: true, status: "signed", submitted_at: new Date().toISOString() }).eq("id", formId)
    toast.success("Form marked as signed")
    if (selectedStaff) fetchHrForms(selectedStaff.id)
  }

  return (
    <div>
      <PageHeader title="HR & Onboarding" description="Manage staff profiles, HR forms, and onboarding documents">
        {user?.role !== "staff" && (
          <Button onClick={() => { setShowAddStaff(true); setValue("branch_id", selectedBranch?.id || "") }}>
            <Plus className="h-4 w-4" /> Add Staff Profile
          </Button>
        )}
      </PageHeader>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Staff List */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4" /> Staff</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-4 space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
              ) : staff.length === 0 ? (
                <EmptyState icon={Users} title="No staff profiles" description="Add a staff profile to get started." className="py-10" />
              ) : (
                <div className="divide-y">
                  {staff.map((s) => (
                    <button
                      key={s.id}
                      className={`w-full p-4 text-left hover:bg-accent transition-colors ${selectedStaff?.id === s.id ? "bg-accent" : ""}`}
                      onClick={() => { setSelectedStaff(s); fetchHrForms(s.id) }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-semibold text-primary">
                            {(s as any).users?.name?.charAt(0) || "?"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{(s as any).users?.name}</p>
                          <p className="text-xs text-muted-foreground">{s.role_title}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Staff Detail */}
        <div className="lg:col-span-2">
          {!selectedStaff ? (
            <Card className="h-64 flex items-center justify-center">
              <EmptyState icon={Users} title="Select a staff member" description="Click on a staff member to view their HR forms and profile." />
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Profile Card */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{(selectedStaff as any).users?.name}</h3>
                      <p className="text-sm text-muted-foreground">{selectedStaff.role_title} · {selectedStaff.contract_type}</p>
                      <p className="text-sm text-muted-foreground">Started: {formatDate(selectedStaff.start_date)}</p>
                      <p className="text-sm text-muted-foreground">Branch: {(selectedStaff as any).branches?.name}</p>
                    </div>
                    <Button size="sm" onClick={() => setShowForm(true)}>
                      <FileText className="h-3.5 w-3.5 mr-1" /> New Form
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* HR Forms */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">HR Forms</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Form Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {HR_FORMS.map((formName) => {
                        const form = hrForms.find((f) => f.form_name === formName)
                        return (
                          <TableRow key={formName}>
                            <TableCell className="font-medium text-sm">{formName}</TableCell>
                            <TableCell>
                              <FormStatusBadge status={form?.status || "not_started"} />
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {form?.submitted_at ? formatDate(form.submitted_at) : "—"}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-7"
                                  onClick={() => { setSelectedFormName(formName); setFormData(form?.form_data as any || {}); setShowForm(true) }}
                                >
                                  {form ? "Edit" : "Start"}
                                </Button>
                                {form && !form.signed && (
                                  <Button size="sm" className="text-xs h-7" onClick={() => markFormSigned(form.id)}>
                                    Sign
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Add Staff Dialog */}
      <Dialog open={showAddStaff} onOpenChange={setShowAddStaff}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add Staff Profile</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onAddStaff)} className="space-y-4">
            <div className="space-y-2">
              <Label>User Account</Label>
              <Select onValueChange={(v) => setValue("user_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select user..." /></SelectTrigger>
                <SelectContent>
                  {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} ({u.email})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {user?.role === "admin" && (
              <div className="space-y-2">
                <Label>Branch</Label>
                <Select onValueChange={(v) => setValue("branch_id", v)} defaultValue={selectedBranch?.id}>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label>Role/Job Title</Label>
              <Input placeholder="e.g. Kitchen Assistant" {...register("role_title")} />
            </div>
            <div className="space-y-2">
              <Label>Contract Type</Label>
              <Select onValueChange={(v) => setValue("contract_type", v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {["Full-Time", "Part-Time", "Zero Hours", "Casual", "Apprenticeship"].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" {...register("start_date")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddStaff(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Add Staff
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* HR Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{selectedFormName || "Select Form"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {!selectedFormName && (
              <div className="space-y-2">
                <Label>Select Form Type</Label>
                <Select onValueChange={setSelectedFormName}>
                  <SelectTrigger><SelectValue placeholder="Select form..." /></SelectTrigger>
                  <SelectContent>
                    {HR_FORMS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            {selectedFormName && (
              <>
                <div className="space-y-2">
                  <Label>Notes / Details</Label>
                  <Textarea
                    rows={5}
                    placeholder="Enter form details, notes, or relevant information..."
                    value={formData.notes || ""}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={formData.date || new Date().toISOString().split("T")[0]} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowForm(false); setSelectedFormName("") }}>Cancel</Button>
            <Button onClick={submitHrForm} disabled={saving || !selectedFormName}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Form
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
