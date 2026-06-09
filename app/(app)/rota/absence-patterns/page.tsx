"use client"

import { useState } from "react"
import { useAbsences, AbsenceRecord, BradfordScore } from "@/hooks/useAttendance"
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
  Calendar, UserX, AlertTriangle, Check, X, ShieldAlert, Plus, HelpCircle, Briefcase, Info,
} from "lucide-react"

export default function AbsencePatternsPage() {
  const { user } = useAuth()
  const { absences, bradfordScores, loading, error, isSyncing, submitAbsence, updateAbsenceStatus } = useAbsences()
  const [search, setSearch] = useState("")
  const [reasonFilter, setReasonFilter] = useState("all")

  // Modal State
  const [modalOpen, setModalOpen] = useState(false)
  
  // Form State
  const [formName, setFormName] = useState("")
  const [formEmail, setFormEmail] = useState("")
  const [formStartDate, setFormStartDate] = useState(new Date().toISOString().split('T')[0])
  const [formEndDate, setFormEndDate] = useState(new Date().toISOString().split('T')[0])
  const [formReason, setFormReason] = useState<AbsenceRecord['reason']>("Sickness")
  const [formNotes, setFormNotes] = useState("")

  const filteredAbsences = absences.filter(abs => {
    const matchesSearch = !search || 
      abs.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      abs.profiles?.email.toLowerCase().includes(search.toLowerCase())

    const matchesReason = reasonFilter === "all" || abs.reason === reasonFilter
    return matchesSearch && matchesReason
  })

  // Date calculation helper
  const getDaysBetween = (start: string, end: string): number => {
    const s = new Date(start)
    const e = new Date(end)
    const diffTime = Math.abs(e.getTime() - s.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  }

  // Summary stats
  const totalDaysAbsent = absences
    .filter(a => a.status === 'Approved' && (a.reason === 'Sickness' || a.reason === 'Unauthorised'))
    .reduce((sum, a) => sum + getDaysBetween(a.start_date, a.end_date), 0)

  const highRiskCount = bradfordScores.filter(s => s.score >= 125).length

  const avgBradfordScore = bradfordScores.length > 0 
    ? Math.round(bradfordScores.reduce((sum, s) => sum + s.score, 0) / bradfordScores.length)
    : 0

  const handleCreateAbsence = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      start_date: formStartDate,
      end_date: formEndDate,
      reason: formReason,
      status: "Pending" as const,
      notes: formNotes,
      email: formEmail,
      full_name: formName,
      user_id: "",
      created_at: new Date().toISOString()
    }

    try {
      await submitAbsence(payload)
      toast.success("Absence request submitted successfully")
      setModalOpen(false)
      // Reset form
      setFormName("")
      setFormEmail("")
      setFormNotes("")
    } catch (err: any) {
      toast.error(err.message || "Failed to submit absence request")
    }
  }

  const handleStatusUpdate = async (id: string, status: 'Approved' | 'Rejected') => {
    await updateAbsenceStatus(id, status)
    toast.success(`Absence request ${status.toLowerCase()}`)
  }

  // Risk badges
  const getRiskBadge = (level: BradfordScore['riskLevel'], score: number) => {
    const colorMap = {
      Low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900",
      Medium: "bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900",
      High: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/20 dark:text-orange-300 dark:border-orange-900",
      Critical: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900",
    }
    return (
      <Badge variant="outline" className={`${colorMap[level]} font-semibold`}>
        {score} - {level} Risk
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Absence Patterns" 
          description="Evaluate sickness rates, Bradford Factor scores, and holiday calendars." 
        />
        {(user?.role === "admin" || user?.role === "manager") && (
          <Button size="sm" className="gap-1.5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" /> Request Absence
          </Button>
        )}
      </div>

      {!isSyncing && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `absence_logs` table does not exist yet. Showing offline simulation. Run the migration script in `supabase/migrations/14_rota_attendance_module.sql` to connect database.
            </p>
          </div>
        </div>
      )}

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-red-500/10 text-red-400 rounded-lg">
            <UserX className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Avg. Bradford Score</p>
            <p className="text-2xl font-bold mt-0.5">{avgBradfordScore}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-orange-500/10 text-orange-500 rounded-lg">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">High Risk Alerts (&gt;125)</p>
            <p className="text-2xl font-bold mt-0.5 text-orange-600 dark:text-orange-400">{highRiskCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total Days Absent (Sickness/Unauth)</p>
            <p className="text-2xl font-bold mt-0.5">{totalDaysAbsent} days</p>
          </div>
        </Card>
      </div>

      {/* Bradford Factor Informational Explainer */}
      <Card className="p-4 bg-muted/20 border-slate-200 dark:border-slate-850">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">What is the Bradford Factor?</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The Bradford Factor is an HR formula used to measure short-term, unplanned absences. It weights frequent short absences heavier than longer continuous absences, as frequent short disruptions are typically more disruptive to operations:
            </p>
            <div className="p-2 bg-slate-900 border border-slate-800 text-white rounded font-mono text-xs w-fit my-2">
              Score = S² × D
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Where <strong className="text-foreground">S (Spells)</strong> is the number of absence instances, and <strong className="text-foreground">D (Days)</strong> is the total days absent.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1.5 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" /> &lt;50 Low (Normal)</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" /> 50-124 Medium (Monitor)</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-500" /> 125-499 High (Review)</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /> 500+ Critical (Action)</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Bradford Factor Scoreboard / Leaderboard */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-indigo-500" /> Bradford Scoreboard
        </h3>
        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b">
                <tr>
                  <th className="px-4 py-2 font-medium">Employee</th>
                  <th className="px-4 py-2 font-medium">Store</th>
                  <th className="px-4 py-2 font-medium text-center">Spells (S)</th>
                  <th className="px-4 py-2 font-medium text-center">Total Days (D)</th>
                  <th className="px-4 py-2 font-medium text-right">Bradford Score (S² × D)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bradfordScores.map(score => (
                  <tr key={score.userId} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-2.5">
                      <div>
                        <p className="font-semibold text-foreground">{score.fullName}</p>
                        <p className="text-xs text-muted-foreground">{score.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{score.branch}</td>
                    <td className="px-4 py-2.5 text-center font-semibold">{score.spells}</td>
                    <td className="px-4 py-2.5 text-center">{score.totalDays} days</td>
                    <td className="px-4 py-2.5 text-right">
                      {getRiskBadge(score.riskLevel, score.score)}
                    </td>
                  </tr>
                ))}
                {bradfordScores.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      No unplanned sickness or unauthorised absence history found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Absence Log & Approvals */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-500" /> Absence & Holiday Records
          </h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input 
              placeholder="Search employee..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="h-8 text-xs w-full sm:w-48 bg-background" 
            />
            <Select value={reasonFilter} onValueChange={setReasonFilter}>
              <SelectTrigger className="h-8 text-xs w-full sm:w-36 bg-background">
                <SelectValue placeholder="All Reasons" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reasons</SelectItem>
                <SelectItem value="Sickness">Sickness</SelectItem>
                <SelectItem value="Holiday">Holiday</SelectItem>
                <SelectItem value="Unauthorised">Unauthorised</SelectItem>
                <SelectItem value="Maternity/Paternity">Maternity/Paternity</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={4} columns={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Employee</th>
                  <th className="px-4 py-2.5 font-medium">Period</th>
                  <th className="px-4 py-2.5 font-medium text-center">Days</th>
                  <th className="px-4 py-2.5 font-medium">Reason</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  {(user?.role === "admin" || user?.role === "manager") && <th className="px-4 py-2.5 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredAbsences.map(abs => {
                  const days = getDaysBetween(abs.start_date, abs.end_date)
                  
                  const reasonColors = {
                    Sickness: "bg-red-50 text-red-700 border-red-150 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900",
                    Holiday: "bg-emerald-50 text-emerald-700 border-emerald-150 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900",
                    Unauthorised: "bg-orange-50 text-orange-700 border-orange-150 dark:bg-orange-950/20 dark:text-orange-300 dark:border-orange-900",
                    "Maternity/Paternity": "bg-indigo-50 text-indigo-700 border-indigo-150 dark:bg-indigo-950/20 dark:text-indigo-300 dark:border-indigo-900",
                    Other: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
                  }

                  const statusColors = {
                    Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400",
                    Approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400",
                    Rejected: "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                  }

                  return (
                    <tr key={abs.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-semibold text-foreground leading-snug">{abs.profiles?.full_name}</p>
                          <p className="text-xs text-muted-foreground">{abs.profiles?.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                        {new Date(abs.start_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} - 
                        <span className="block">
                          {new Date(abs.end_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">{days} days</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-xs font-medium ${reasonColors[abs.reason]}`}>
                          {abs.reason}
                        </Badge>
                        {abs.notes && (
                          <span className="block text-[10px] text-muted-foreground mt-0.5 max-w-xs truncate" title={abs.notes}>
                            {abs.notes}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[abs.status]}`}>
                          {abs.status}
                        </span>
                      </td>
                      {(user?.role === "admin" || user?.role === "manager") && (
                        <td className="px-4 py-3 text-right">
                          {abs.status === "Pending" ? (
                            <div className="flex justify-end gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                                onClick={() => handleStatusUpdate(abs.id, "Approved")}
                                title="Approve Request"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                                onClick={() => handleStatusUpdate(abs.id, "Rejected")}
                                title="Reject Request"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Closed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
                {filteredAbsences.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No matching absence records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* New Absence Request Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Absence Request</DialogTitle>
            <DialogDescription>
              Submit a new holiday or register a sickness/unplanned absence for a staff member.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateAbsence} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="absName">Staff Name</Label>
                <Input 
                  id="absName" 
                  placeholder="Full name" 
                  value={formName} 
                  onChange={e => setFormName(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="absEmail">Staff Email</Label>
                <Input 
                  id="absEmail" 
                  type="email" 
                  placeholder="email@ranna.co.uk" 
                  value={formEmail} 
                  onChange={e => setFormEmail(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="absStart">Start Date</Label>
                <Input 
                  id="absStart" 
                  type="date" 
                  value={formStartDate} 
                  onChange={e => setFormStartDate(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="absEnd">End Date</Label>
                <Input 
                  id="absEnd" 
                  type="date" 
                  value={formEndDate} 
                  onChange={e => setFormEndDate(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Absence Reason</Label>
              <Select value={formReason} onValueChange={(val: any) => setFormReason(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sickness">Sickness (Counts in Bradford Factor)</SelectItem>
                  <SelectItem value="Holiday">Holiday (Planned)</SelectItem>
                  <SelectItem value="Unauthorised">Unauthorised Absence (Counts in Bradford)</SelectItem>
                  <SelectItem value="Maternity/Paternity">Maternity / Paternity</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="absNotes">Notes / Comments</Label>
              <Input 
                id="absNotes" 
                placeholder="Reason details or certificate number" 
                value={formNotes} 
                onChange={e => setFormNotes(e.target.value)} 
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
