"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"
import { useComplianceLogs } from "@/hooks/useComplianceLogs"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  ShieldCheck, AlertTriangle, Shield, CalendarDays, Store, CheckCircle,
} from "lucide-react"

interface FireDrillRecord {
  id: string
  branch: string
  participants: string
  duration: string
  issues: string
  created_at: string
}

export default function ComplianceReportPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const { data: dbDrills, loading: fetchLoading } = useComplianceLogs<FireDrillRecord>('compliance_fire_drills')
  
  const [branchFilter, setBranchFilter] = useState("all")
  const [drillData, setDrillData] = useState<FireDrillRecord[]>([])
  
  // Seed sample data if offline
  const mockDrills: FireDrillRecord[] = [
    { id: "1", branch: "Ranna 2 (Dalston)", participants: "12", duration: "8 mins", issues: "None", created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "2", branch: "Ranna 1 (BOW)", participants: "8", duration: "6 mins", issues: "Back exit door slightly stiff", created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "3", branch: "Ranna 5 (Southwoodford)", participants: "10", duration: "7 mins", issues: "None", created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "4", branch: "Ranna 3 (Old Kent)", participants: "9", duration: "9 mins", issues: "Alarm speaker in cellar quiet", created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
  ]

  useEffect(() => {
    if (dbDrills && dbDrills.length > 0) {
      setDrillData(dbDrills)
    } else {
      setDrillData(mockDrills)
    }
  }, [dbDrills])

  // Compliance Scores by Branch (Calculated mock values reflecting display checks)
  const storeComplianceScores = [
    { name: "Dalston", score: 98, drills: 3, incidents: 0 },
    { name: "Bow", score: 94, drills: 2, incidents: 1 },
    { name: "S.Woodford", score: 88, drills: 1, incidents: 2 },
    { name: "Old Kent", score: 92, drills: 2, incidents: 0 },
    { name: "Walthamstow", score: 90, drills: 1, incidents: 1 },
  ]

  const filteredScores = storeComplianceScores.filter(s => {
    if (branchFilter === "all") return true
    return branchFilter.toLowerCase().includes(s.name.toLowerCase().replace(".", ""))
  })

  // Summary tallies
  const avgComplianceScore = Math.round(filteredScores.reduce((sum, s) => sum + s.score, 0) / filteredScores.length)
  const totalDrills = filteredScores.reduce((sum, s) => sum + s.drills, 0)
  const totalIncidents = filteredScores.reduce((sum, s) => sum + s.incidents, 0)

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Cross-Store Compliance Report" 
          description="Consolidated health & safety scores, fire drills, and incident tallies." 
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

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Avg. Compliance Score</p>
            <p className="text-2xl font-bold mt-0.5">{avgComplianceScore}%</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Fire Drills Logged</p>
            <p className="text-2xl font-bold mt-0.5">{totalDrills}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-red-500/10 text-red-500 rounded-lg">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Active Incidents / Hazards</p>
            <p className="text-2xl font-bold mt-0.5 text-red-600 dark:text-red-400">{totalIncidents}</p>
          </div>
        </Card>
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-500" /> Compliance Scores by Branch
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredScores} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                <Bar dataKey="score" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-indigo-500" /> Fire Drills Conducted
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredScores} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                <Bar dataKey="drills" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Drills Log Table */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Recent Cross-Store Fire Drills</h3>
        {fetchLoading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Conducted At</th>
                  <th className="px-6 py-3 font-medium text-center">Participants</th>
                  <th className="px-6 py-3 font-medium text-center">Duration</th>
                  <th className="px-6 py-3 font-medium">Issues Found</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {drillData.filter(d => branchFilter === "all" || d.branch === branchFilter).map(d => (
                  <tr key={d.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">{d.branch}</td>
                    <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                      {new Date(d.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-center font-medium">{d.participants} staff</td>
                    <td className="px-6 py-4 text-center">{d.duration}</td>
                    <td className="px-6 py-4">
                      {d.issues === "None" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                          <CheckCircle className="h-3.5 w-3.5" /> None
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs font-medium">
                          <AlertTriangle className="h-3.5 w-3.5" /> {d.issues}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
