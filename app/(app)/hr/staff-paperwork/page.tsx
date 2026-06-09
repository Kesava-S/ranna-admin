"use client"

import { useEffect, useState } from "react"
import { useStaffRecords, type StaffRecord } from "@/hooks/useHR"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { toast } from "sonner"
import {
  Users, ChevronRight, ArrowLeft, Save, Search, Phone,
  MapPin, Shield, Calendar, FileText, Mail, User, Building2,
  AlertCircle, CheckCircle2,
} from "lucide-react"

export default function StaffRecordsPage() {
  const { user } = useAuth()
  const { staff, loading, fetchStaff, updateStaffProfile } = useStaffRecords()
  const [selectedStaff, setSelectedStaff] = useState<StaffRecord | null>(null)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [branchFilter, setBranchFilter] = useState("all")
  const [saving, setSaving] = useState(false)

  // Editable fields for the selected staff profile
  const [editForm, setEditForm] = useState<Partial<StaffRecord>>({})

  useEffect(() => {
    fetchStaff()
  }, [fetchStaff])

  useEffect(() => {
    if (selectedStaff) {
      setEditForm({
        full_name: selectedStaff.full_name || "",
        phone: selectedStaff.phone || "",
        address: selectedStaff.address || "",
        emergency_contact_name: selectedStaff.emergency_contact_name || "",
        emergency_contact_phone: selectedStaff.emergency_contact_phone || "",
        ni_number: selectedStaff.ni_number || "",
        contract_type: selectedStaff.contract_type || "Full-Time",
        start_date: selectedStaff.start_date || "",
        date_of_birth: selectedStaff.date_of_birth || "",
        nationality: selectedStaff.nationality || "",
        right_to_work_status: selectedStaff.right_to_work_status || "Not Checked",
        notes: selectedStaff.notes || "",
      })
    }
  }, [selectedStaff])

  const handleSave = async () => {
    if (!selectedStaff) return
    setSaving(true)
    try {
      await updateStaffProfile(selectedStaff.user_id, editForm)
      setSelectedStaff(prev => prev ? { ...prev, ...editForm } : null)
      toast.success("Staff profile updated")
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const filteredStaff = staff.filter(s => {
    const matchesSearch = !search ||
      (s.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === "all" || s.role === roleFilter
    const matchesBranch = branchFilter === "all" || s.branch === branchFilter
    return matchesSearch && matchesRole && matchesBranch
  })

  const branches = [...new Set(staff.map(s => s.branch).filter(Boolean))] as string[]
  const activeCount = staff.filter(s => s.is_active).length

  // ── Detail view ───────────────────────────────────────────────────────────
  if (selectedStaff) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setSelectedStaff(null)}>
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back
          </Button>
          <div>
            <h2 className="text-xl font-semibold" style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}>
              {selectedStaff.full_name || "Unnamed Staff"}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className="capitalize text-xs">{selectedStaff.role}</Badge>
              {selectedStaff.branch && <span className="text-xs text-muted-foreground">{selectedStaff.branch}</span>}
              <Badge variant={selectedStaff.is_active ? "default" : "destructive"} className="text-xs">
                {selectedStaff.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        </div>

        <Tabs defaultValue="personal">
          <TabsList className="mb-4">
            <TabsTrigger value="personal">Personal Details</TabsTrigger>
            <TabsTrigger value="employment">Employment</TabsTrigger>
            <TabsTrigger value="emergency">Emergency & ID</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4" /> Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={editForm.full_name || ""}
                    onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={selectedStaff.email} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={editForm.phone || ""}
                    onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+44 7700 900000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={editForm.date_of_birth || ""}
                    onChange={e => setEditForm(f => ({ ...f, date_of_birth: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nationality">Nationality</Label>
                  <Input
                    id="nationality"
                    value={editForm.nationality || ""}
                    onChange={e => setEditForm(f => ({ ...f, nationality: e.target.value }))}
                    placeholder="e.g. British"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={editForm.address || ""}
                    onChange={e => setEditForm(f => ({ ...f, address: e.target.value }))}
                    placeholder="Full postal address"
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employment">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4" /> Employment Details</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input value={selectedStaff.role} disabled className="bg-muted capitalize" />
                </div>
                <div className="space-y-2">
                  <Label>Branch</Label>
                  <Input value={selectedStaff.branch || "Unassigned"} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contractType">Contract Type</Label>
                  <Select
                    value={editForm.contract_type || "Full-Time"}
                    onValueChange={v => setEditForm(f => ({ ...f, contract_type: v }))}
                  >
                    <SelectTrigger id="contractType"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-Time">Full-Time</SelectItem>
                      <SelectItem value="Part-Time">Part-Time</SelectItem>
                      <SelectItem value="Zero Hours">Zero Hours</SelectItem>
                      <SelectItem value="Fixed Term">Fixed Term</SelectItem>
                      <SelectItem value="Casual">Casual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={editForm.start_date || ""}
                    onChange={e => setEditForm(f => ({ ...f, start_date: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="emergency">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4" /> Emergency Contact & ID</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="emergencyName">Emergency Contact Name</Label>
                  <Input
                    id="emergencyName"
                    value={editForm.emergency_contact_name || ""}
                    onChange={e => setEditForm(f => ({ ...f, emergency_contact_name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyPhone">Emergency Contact Phone</Label>
                  <Input
                    id="emergencyPhone"
                    value={editForm.emergency_contact_phone || ""}
                    onChange={e => setEditForm(f => ({ ...f, emergency_contact_phone: e.target.value }))}
                    placeholder="+44 7700 900000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="niNumber">National Insurance Number</Label>
                  <Input
                    id="niNumber"
                    value={editForm.ni_number || ""}
                    onChange={e => setEditForm(f => ({ ...f, ni_number: e.target.value }))}
                    placeholder="e.g. QQ 12 34 56 A"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rtw">Right to Work Status</Label>
                  <Select
                    value={editForm.right_to_work_status || "Not Checked"}
                    onValueChange={v => setEditForm(f => ({ ...f, right_to_work_status: v }))}
                  >
                    <SelectTrigger id="rtw"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Checked">Not Checked</SelectItem>
                      <SelectItem value="Verified">Verified</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><FileText className="h-4 w-4" /> Internal Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={editForm.notes || ""}
                  onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Add internal notes about this staff member..."
                  rows={6}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {user?.role === "admin" && (
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : <><Save className="h-4 w-4 mr-2" /> Save Changes</>}
            </Button>
          </div>
        )}
      </div>
    )
  }

  // ── List view ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader title="Staff Records" description={`${staff.length} staff members${activeCount !== staff.length ? ` · ${activeCount} active` : ""}`} />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center"><Users className="h-4 w-4 text-primary" /></div>
              <div>
                <p className="text-2xl font-bold">{staff.length}</p>
                <p className="text-xs text-muted-foreground">Total Staff</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/10 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>
              <div>
                <p className="text-2xl font-bold">{activeCount}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center"><AlertCircle className="h-4 w-4 text-amber-600" /></div>
              <div>
                <p className="text-2xl font-bold">{staff.filter(s => s.right_to_work_status === 'Pending' || s.right_to_work_status === 'Not Checked').length}</p>
                <p className="text-xs text-muted-foreground">RTW Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-blue-500/10 flex items-center justify-center"><Building2 className="h-4 w-4 text-blue-600" /></div>
              <div>
                <p className="text-2xl font-bold">{branches.length}</p>
                <p className="text-xs text-muted-foreground">Branches</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center bg-muted/5">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-full md:w-[160px]"><SelectValue placeholder="All Roles" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
            </SelectContent>
          </Select>
          {user?.role === "admin" && (
            <Select value={branchFilter} onValueChange={setBranchFilter}>
              <SelectTrigger className="w-full md:w-[200px]"><SelectValue placeholder="All Branches" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                {branches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </div>

        {loading ? (
          <div className="p-4"><TableSkeleton rows={6} columns={6} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Contract</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredStaff.map(s => (
                  <tr key={s.user_id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                          {(s.full_name || s.email).charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{s.full_name || "Unnamed"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{s.email}</td>
                    <td className="px-6 py-4"><Badge variant="secondary" className="capitalize text-xs">{s.role}</Badge></td>
                    <td className="px-6 py-4 text-muted-foreground">{s.branch || "—"}</td>
                    <td className="px-6 py-4 text-muted-foreground">{s.contract_type || "—"}</td>
                    <td className="px-6 py-4">
                      <Badge variant={s.is_active ? "default" : "destructive"} className="text-xs">
                        {s.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => setSelectedStaff(s)}>
                        <ChevronRight className="h-3 w-3 mr-1" /> Profile
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredStaff.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No staff found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
