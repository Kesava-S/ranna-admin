"use client"

import { useState, useEffect } from "react"
import { useLiveAttendance } from "@/hooks/useAttendance"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  Users, Store, Clock, Search, LogOut, AlertTriangle, ShieldCheck, Play,
} from "lucide-react"

// A component that calculates and updates active elapsed duration in real-time
function ElapsedTime({ clockIn }: { clockIn: string }) {
  const [elapsed, setElapsed] = useState("")

  useEffect(() => {
    const update = () => {
      const diffMs = Date.now() - new Date(clockIn).getTime()
      if (diffMs < 0) {
        setElapsed("0m")
        return
      }
      const diffMins = Math.floor(diffMs / (1000 * 60))
      const hours = Math.floor(diffMins / 60)
      const mins = diffMins % 60
      setElapsed(hours > 0 ? `${hours}h ${mins}m` : `${mins}m`)
    }
    update()
    const interval = setInterval(update, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [clockIn])

  return <span>{elapsed}</span>
}

export default function LiveAttendancePage() {
  const { user } = useAuth()
  const { liveAttendance, loading, error, isSyncing, clockOutStaff } = useLiveAttendance()
  const [search, setSearch] = useState("")
  const [branchFilter, setBranchFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")

  // Filter logs
  const filteredLogs = liveAttendance.filter(att => {
    const matchesSearch = !search || 
      att.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      att.profiles?.email.toLowerCase().includes(search.toLowerCase())
    
    const matchesBranch = branchFilter === "all" || att.branch === branchFilter
    const matchesRole = roleFilter === "all" || att.profiles?.role === roleFilter

    return matchesSearch && matchesBranch && matchesRole
  })

  // Aggregated Stats
  const totalClockedIn = liveAttendance.length
  const dalstonActive = liveAttendance.filter(a => a.branch.includes("Dalston")).length
  const bowActive = liveAttendance.filter(a => a.branch.includes("BOW") || a.branch.includes("Bow")).length
  const otherActive = totalClockedIn - dalstonActive - bowActive

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader 
          title="Live Staff Attendance" 
          description="Real-time check-in status and active shifts across all stores." 
        />
        
        {/* Pulsing indicator for active status */}
        <div className="flex items-center gap-2 bg-[#0f1117]/10 dark:bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 w-fit">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Live System Active</span>
        </div>
      </div>

      {!isSyncing && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `attendance_logs` table does not exist yet. Showing offline simulation. Run the migration script in `supabase/migrations/14_rota_attendance_module.sql` to connect database.
            </p>
          </div>
        </div>
      )}

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white relative overflow-hidden">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Clocked In</p>
            <p className="text-2xl font-bold mt-0.5">{totalClockedIn}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Ranna 2 (Dalston)</p>
            <p className="text-2xl font-bold mt-0.5">{dalstonActive}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-lg">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Ranna 1 (Bow)</p>
            <p className="text-2xl font-bold mt-0.5">{bowActive}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-violet-500/10 text-violet-500 rounded-lg">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Other Branches</p>
            <p className="text-2xl font-bold mt-0.5">{otherActive}</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-3 bg-muted/30 p-3 rounded-lg border">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search staff by name or email..." 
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

        <div className="w-full md:w-40">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Filter Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Table */}
      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={6} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Staff Member</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Primary Branch</th>
                  <th className="px-6 py-3 font-medium">Active Branch</th>
                  <th className="px-6 py-3 font-medium">Clocked In At</th>
                  <th className="px-6 py-3 font-medium">Time Active</th>
                  {user?.role === "admin" && <th className="px-6 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredLogs.map(att => {
                  const isCrossStore = att.branch !== att.profiles?.branch
                  
                  return (
                    <tr key={att.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-200 flex items-center justify-center font-bold text-xs uppercase">
                            {att.profiles?.full_name?.split(" ").map(w => w[0]).join("") || "?"}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground leading-snug">{att.profiles?.full_name}</p>
                            <p className="text-xs text-muted-foreground">{att.profiles?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant="outline" 
                          className={`text-xs capitalize font-medium ${
                            att.profiles?.role === "manager" 
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-300 dark:border-indigo-900" 
                              : "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800"
                          }`}
                        >
                          {att.profiles?.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{att.profiles?.branch || "All Branches"}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 font-medium ${isCrossStore ? 'text-amber-600 font-semibold' : 'text-foreground'}`}>
                          {att.branch}
                          {isCrossStore && (
                            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-250 text-[10px] h-4 leading-none py-0">
                              Cover
                            </Badge>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground text-xs font-mono">
                        {new Date(att.clock_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        <span className="text-[10px] text-muted-foreground block mt-0.5">
                          {new Date(att.clock_in).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        <ElapsedTime clockIn={att.clock_in} />
                      </td>
                      {user?.role === "admin" && (
                        <td className="px-6 py-4 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 h-7 text-xs font-medium gap-1"
                            onClick={() => clockOutStaff(att.id)}
                          >
                            <LogOut className="h-3 w-3" /> Force Clock Out
                          </Button>
                        </td>
                      )}
                    </tr>
                  )
                })}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No active clock-ins found matching the selected filters.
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
