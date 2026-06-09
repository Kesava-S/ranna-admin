"use client"

import { useState } from "react"
import { useTimesheets, AttendanceRecord } from "@/hooks/useAttendance"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  FileText, Calendar, DollarSign, Search, Edit2, Trash2, Plus, AlertTriangle, Download, Clock,
} from "lucide-react"

export default function CrossStoreTimesheetsPage() {
  const { user } = useAuth()
  const { timesheets, loading, error, isSyncing, saveTimesheetEntry, deleteTimesheetEntry } = useTimesheets()
  const [search, setSearch] = useState("")
  const [branchFilter, setBranchFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("7") // Days limit

  // Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<Partial<AttendanceRecord> | null>(null)
  
  // Form State
  const [formEmail, setFormEmail] = useState("")
  const [formName, setFormName] = useState("")
  const [formBranch, setFormBranch] = useState("Ranna 2 (Dalston)")
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0])
  const [formClockIn, setFormClockIn] = useState("09:00")
  const [formClockOut, setFormClockOut] = useState("17:00")
  const [formNotes, setFormNotes] = useState("")

  // Filter out live (active) sessions, only show completed ones
  const completedShifts = timesheets.filter(att => att.clock_out !== null)

  const filteredShifts = completedShifts.filter(att => {
    const matchesSearch = !search || 
      att.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      att.profiles?.email.toLowerCase().includes(search.toLowerCase())
    
    const matchesBranch = branchFilter === "all" || att.branch === branchFilter

    const daysLimit = parseInt(dateFilter)
    let matchesDate = true
    if (daysLimit > 0) {
      const shiftDate = new Date(att.clock_in)
      const diffTime = Date.now() - shiftDate.getTime()
      const diffDays = diffTime / (1000 * 60 * 60 * 24)
      matchesDate = diffDays <= daysLimit
    }

    return matchesSearch && matchesBranch && matchesDate
  })

  // Hourly Rate Calculation (Mock hourly rates based on roles)
  const getHourlyRate = (role?: string) => {
    if (role === "admin" || role === "owner") return 20
    if (role === "manager") return 15
    return 12 // Default staff rate
  }

  // Calculate shift duration in hours
  const getShiftHours = (clockIn: string, clockOut: string | null): number => {
    if (!clockOut) return 0
    const diffMs = new Date(clockOut).getTime() - new Date(clockIn).getTime()
    return Math.max(0, parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2)))
  }

  // Total aggregates
  const totalHours = filteredShifts.reduce((sum, att) => sum + getShiftHours(att.clock_in, att.clock_out), 0)
  const totalCost = filteredShifts.reduce((sum, att) => {
    const hours = getShiftHours(att.clock_in, att.clock_out)
    const rate = getHourlyRate(att.profiles?.role)
    return sum + (hours * rate)
  }, 0)
  const totalShifts = filteredShifts.length

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  const openAddModal = () => {
    setEditingEntry(null)
    setFormEmail("")
    setFormName("")
    setFormBranch("Ranna 2 (Dalston)")
    setFormDate(new Date().toISOString().split('T')[0])
    setFormClockIn("09:00")
    setFormClockOut("17:00")
    setFormNotes("")
    setModalOpen(true)
  }

  const openEditModal = (entry: AttendanceRecord) => {
    setEditingEntry(entry)
    setFormEmail(entry.profiles?.email || "")
    setFormName(entry.profiles?.full_name || "")
    setFormBranch(entry.branch)
    
    const inDate = new Date(entry.clock_in)
    setFormDate(inDate.toISOString().split('T')[0])
    
    setFormClockIn(inDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }))
    
    if (entry.clock_out) {
      const outDate = new Date(entry.clock_out)
      setFormClockOut(outDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }))
    }
    
    setFormNotes(entry.notes || "")
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const combinedIn = new Date(`${formDate}T${formClockIn}:00`).toISOString()
    const combinedOut = new Date(`${formDate}T${formClockOut}:00`).toISOString()

    const payload: Partial<AttendanceRecord> & { email?: string; full_name?: string } = {
      branch: formBranch,
      clock_in: combinedIn,
      clock_out: combinedOut,
      notes: formNotes,
    }

    if (editingEntry) {
      payload.id = editingEntry.id
    } else {
      payload.email = formEmail
      payload.full_name = formName
    }

    try {
      await saveTimesheetEntry(payload)
      toast.success(editingEntry ? "Timesheet entry updated successfully" : "New timesheet entry added")
      setModalOpen(false)
    } catch (err: any) {
      toast.error(err.message || "Failed to save timesheet entry")
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this timesheet entry?")) {
      await deleteTimesheetEntry(id)
      toast.success("Entry deleted")
    }
  }

  // Simple CSV Export
  const exportCSV = () => {
    const headers = "Staff Name,Email,Date,Branch,Clock In,Clock Out,Hours Worked,Est. Cost,Notes\n"
    const rows = filteredShifts.map(s => {
      const hrs = getShiftHours(s.clock_in, s.clock_out)
      const cost = hrs * getHourlyRate(s.profiles?.role)
      return `"${s.profiles?.full_name}","${s.profiles?.email}","${new Date(s.clock_in).toLocaleDateString()}","${s.branch}","${new Date(s.clock_in).toLocaleTimeString()}","${s.clock_out ? new Date(s.clock_out).toLocaleTimeString() : ''}",${hrs},£${cost.toFixed(2)},"${s.notes || ''}"`
    }).join("\n")

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `timesheets_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Cross-Store Timesheets" 
          description="Detailed hours worked and cost estimations across all locations." 
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 h-9" onClick={exportCSV}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          {(user?.role === "admin" || user?.role === "manager") && (
            <Button size="sm" className="gap-1.5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openAddModal}>
              <Plus className="h-4 w-4" /> Manual Entry
            </Button>
          )}
        </div>
      </div>

      {!isSyncing && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `attendance_logs` table is not initialized. Running simulation. Apply migration script in `supabase/migrations/14_rota_attendance_module.sql` to connect database.
            </p>
          </div>
        </div>
      )}

      {/* Aggregate summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Hours Logged</p>
            <p className="text-2xl font-bold mt-0.5">{totalHours.toFixed(1)} hrs</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Est. Gross Payroll</p>
            <p className="text-2xl font-bold mt-0.5">£{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Shifts Completed</p>
            <p className="text-2xl font-bold mt-0.5">{totalShifts}</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-3 bg-muted/30 p-3 rounded-lg border">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by staff name or email..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="pl-9 bg-background" 
          />
        </div>

        <div className="w-full md:w-48">
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Filter Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {branches.map(b => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full md:w-48">
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Past 7 Days</SelectItem>
              <SelectItem value="14">Past 14 Days</SelectItem>
              <SelectItem value="30">Past 30 Days</SelectItem>
              <SelectItem value="0">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Timesheets List */}
      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={7} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Staff Member</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 font-medium">Clock In / Out</th>
                  <th className="px-6 py-3 font-medium text-center">Hours</th>
                  <th className="px-6 py-3 font-medium text-right">Est. Cost</th>
                  {(user?.role === "admin" || user?.role === "manager") && <th className="px-6 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredShifts.map(s => {
                  const hrs = getShiftHours(s.clock_in, s.clock_out)
                  const rate = getHourlyRate(s.profiles?.role)
                  const cost = hrs * rate
                  const isCrossStore = s.branch !== s.profiles?.branch

                  return (
                    <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-foreground">{s.profiles?.full_name}</p>
                          <p className="text-xs text-muted-foreground">{s.profiles?.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                        {new Date(s.clock_in).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium ${isCrossStore ? 'text-amber-600 font-semibold' : 'text-foreground'}`}>
                          {s.branch}
                          {isCrossStore && <span className="text-[10px] text-amber-500 font-bold">(Cover)</span>}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                        {new Date(s.clock_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {s.clock_out ? new Date(s.clock_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Active"}
                      </td>
                      <td className="px-6 py-4 text-center font-medium">{hrs.toFixed(1)} hrs</td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-900 dark:text-white">
                        £{cost.toFixed(2)}
                      </td>
                      {(user?.role === "admin" || user?.role === "manager") && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                              onClick={() => openEditModal(s)}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                              onClick={() => handleDelete(s.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
                {filteredShifts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No timesheet records found for this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Manual Entry & Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingEntry ? "Edit Shift Log" : "Add Manual Shift Log"}</DialogTitle>
            <DialogDescription>
              {editingEntry ? "Correct attendance and hours logs for this employee." : "Record a manual shift entry for staff who forgot to clock in/out."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!editingEntry && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="staffName">Staff Name</Label>
                  <Input 
                    id="staffName" 
                    placeholder="Full name" 
                    value={formName} 
                    onChange={e => setFormName(e.target.value)} 
                    required 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="staffEmail">Staff Email</Label>
                  <Input 
                    id="staffEmail" 
                    type="email" 
                    placeholder="email@ranna.co.uk" 
                    value={formEmail} 
                    onChange={e => setFormEmail(e.target.value)} 
                    required 
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Work Branch</Label>
                <Select value={formBranch} onValueChange={setFormBranch}>
                  <SelectTrigger>
                    <SelectValue placeholder="Branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map(b => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="shiftDate">Shift Date</Label>
                <Input 
                  id="shiftDate" 
                  type="date" 
                  value={formDate} 
                  onChange={e => setFormDate(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="clockIn">Clock In Time</Label>
                <Input 
                  id="clockIn" 
                  type="time" 
                  value={formClockIn} 
                  onChange={e => setFormClockIn(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="clockOut">Clock Out Time</Label>
                <Input 
                  id="clockOut" 
                  type="time" 
                  value={formClockOut} 
                  onChange={e => setFormClockOut(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="shiftNotes">Notes (optional)</Label>
              <Input 
                id="shiftNotes" 
                placeholder="Details, e.g. late check in reason" 
                value={formNotes} 
                onChange={e => setFormNotes(e.target.value)} 
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Save Log
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
