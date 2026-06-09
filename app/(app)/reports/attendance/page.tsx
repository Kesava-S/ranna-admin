"use client"

import { useState, useMemo } from "react"
import { useTimesheets } from "@/hooks/useAttendance"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  Clock, Users, Calendar, Store, UserCheck, TrendingUp,
} from "lucide-react"

export default function AttendanceReportPage() {
  const { timesheets, loading } = useTimesheets()
  const [branchFilter, setBranchFilter] = useState("all")

  // Exclude active sessions for historical aggregations
  const completedShifts = useMemo(() => {
    return timesheets.filter(t => t.clock_out !== null)
  }, [timesheets])

  const getShiftHours = (clockIn: string, clockOut: string | null): number => {
    if (!clockOut) return 0
    const diffMs = new Date(clockOut).getTime() - new Date(clockIn).getTime()
    return Math.max(0, parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2)))
  }

  // Aggregate stats by Store for Charting
  const storeData = useMemo(() => {
    const storeMap: Record<string, { name: string; hours: number; shifts: number }> = {}
    completedShifts.forEach(s => {
      const hrs = getShiftHours(s.clock_in, s.clock_out)
      if (!storeMap[s.branch]) {
        storeMap[s.branch] = { name: s.branch.replace("Ranna ", "R"), hours: 0, shifts: 0 }
      }
      storeMap[s.branch].hours += hrs
      storeMap[s.branch].shifts++
    })
    return Object.values(storeMap)
  }, [completedShifts])

  const filteredStoreData = useMemo(() => {
    if (branchFilter === "all") return storeData
    return storeData.filter(d => branchFilter.includes(d.name.replace("R", "Ranna ")))
  }, [storeData, branchFilter])

  // Summary tallies
  const totalHours = completedShifts.reduce((sum, s) => sum + getShiftHours(s.clock_in, s.clock_out), 0)
  const totalShifts = completedShifts.length
  const avgShiftHours = totalShifts > 0 ? parseFloat((totalHours / totalShifts).toFixed(1)) : 0
  const activeCount = timesheets.filter(t => t.clock_out === null).length

  // Staff Leaderboard (who worked most hours)
  const staffLeaderboard = useMemo(() => {
    const staffMap: Record<string, { name: string; email: string; hours: number; shifts: number; branch: string }> = {}
    completedShifts.forEach(s => {
      const uid = s.user_id
      const hrs = getShiftHours(s.clock_in, s.clock_out)
      if (!staffMap[uid]) {
        staffMap[uid] = {
          name: s.profiles?.full_name || "Unknown",
          email: s.profiles?.email || "",
          hours: 0,
          shifts: 0,
          branch: s.profiles?.branch || "All Branches"
        }
      }
      staffMap[uid].hours += hrs
      staffMap[uid].shifts++
    })
    return Object.values(staffMap).sort((a, b) => b.hours - a.hours)
  }, [completedShifts])

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Staff Attendance Report — All Stores" 
          description="Aggregated working hours, shifts completed, and live active staff status." 
        />
        <div className="w-full sm:w-48">
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Filter Store" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stores</SelectItem>
              {branches.map(b => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Live Clocked In</p>
            <p className="text-2xl font-bold mt-0.5 text-blue-600 dark:text-blue-400">{activeCount} staff</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-lg">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Average Shift</p>
            <p className="text-2xl font-bold mt-0.5">{avgShiftHours} hrs</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-violet-500/10 text-violet-500 rounded-lg">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total Shifts</p>
            <p className="text-2xl font-bold mt-0.5">{totalShifts}</p>
          </div>
        </Card>
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-500" /> Total Hours Worked by Store Location
          </h3>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Loading charts...</div>
            ) : filteredStoreData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No attendance data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredStoreData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Staff Hours Leaderboard */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-500" /> Employee Working Hours Leaderboard
        </h3>
        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Employee</th>
                  <th className="px-6 py-3 font-medium">Home Store</th>
                  <th className="px-6 py-3 font-medium text-center">Completed Shifts</th>
                  <th className="px-6 py-3 font-medium text-center">Total Hours Worked</th>
                  <th className="px-6 py-3 font-medium text-right">Avg. Shift Length</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {staffLeaderboard.map(score => {
                  const avgLength = score.shifts > 0 ? (score.hours / score.shifts).toFixed(1) : 0
                  return (
                    <tr key={score.email} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 font-semibold text-foreground">{score.name}</td>
                      <td className="px-6 py-3 text-muted-foreground">{score.branch}</td>
                      <td className="px-6 py-3 text-center">{score.shifts} shifts</td>
                      <td className="px-6 py-3 text-center font-bold text-slate-800 dark:text-slate-200">{score.hours.toFixed(1)} hrs</td>
                      <td className="px-6 py-3 text-right">{avgLength} hrs/shift</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
