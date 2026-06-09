"use client"

import { useState, useEffect } from "react"
import { useCertifiedTraining } from "@/hooks/useHR"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  GraduationCap, AlertTriangle, ShieldCheck, CheckCircle2, Award, Users,
} from "lucide-react"

export default function TrainingReportPage() {
  const { user } = useAuth()
  const { records, loading } = useCertifiedTraining()
  const [branchFilter, setBranchFilter] = useState("all")
  const [certifiedData, setCertifiedData] = useState<any[]>([])

  // Seed sample training completion records if offline
  const mockCertified = [
    { id: "1", profiles: { full_name: "Maya Manager", email: "manager@ranna.co.uk", branch: "Ranna 2 (Dalston)" }, training_modules: { title: "Level 2 Food Safety (Highfield)" }, expires_at: "2027-03-15", status: "Valid" },
    { id: "2", profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", branch: "Ranna 2 (Dalston)" }, training_modules: { title: "First Aid at Work (3-day HSE)" }, expires_at: "2025-12-10", status: "Expired" },
    { id: "3", profiles: { full_name: "Priya Patel", email: "priya@ranna.co.uk", branch: "Ranna 5 (Southwoodford)" }, training_modules: { title: "Level 2 Food Safety (Highfield)" }, expires_at: "2026-06-25", status: "Expiring Soon" },
    { id: "4", profiles: { full_name: "Ahmed Ali", email: "ahmed@ranna.co.uk", branch: "Ranna 3 (Old Kent)" }, training_modules: { title: "Level 2 Food Safety (Highfield)" }, expires_at: "2026-08-01", status: "Valid" },
  ]

  useEffect(() => {
    if (records && records.length > 0) {
      setCertifiedData(records)
    } else {
      setCertifiedData(mockCertified)
    }
  }, [records])

  // Mock aggregated completion rates by store
  const storeCompletionData = [
    { name: "Dalston", rate: 85, completed: 12, pending: 2 },
    { name: "Bow", rate: 70, completed: 8, pending: 3 },
    { name: "S.Woodford", rate: 95, completed: 15, pending: 1 },
    { name: "Old Kent", rate: 60, completed: 6, pending: 4 },
    { name: "Walthamstow", rate: 75, completed: 9, pending: 3 },
  ]

  const filteredScores = storeCompletionData.filter(s => {
    if (branchFilter === "all") return true
    return branchFilter.toLowerCase().includes(s.name.toLowerCase().replace(".", ""))
  })

  // Summary Metrics
  const avgCompletionRate = Math.round(filteredScores.reduce((sum, s) => sum + s.rate, 0) / filteredScores.length)
  const totalCompleted = filteredScores.reduce((sum, s) => sum + s.completed, 0)
  const totalPending = filteredScores.reduce((sum, s) => sum + s.pending, 0)

  // Certified Stats
  const activeCertified = certifiedData.filter(r => r.status === "Valid").length
  const expiredCertified = certifiedData.filter(r => r.status === "Expired").length

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Training Completion Report" 
          description="Track mandatory module progress and external certified training expiries." 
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
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Avg. Completion Rate</p>
            <p className="text-2xl font-bold mt-0.5">{avgCompletionRate}%</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Modules Completed</p>
            <p className="text-2xl font-bold mt-0.5">{totalCompleted}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Active Certificates</p>
            <p className="text-2xl font-bold mt-0.5">{activeCertified}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-red-500/10 text-red-500 rounded-lg">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Expired Certificates</p>
            <p className="text-2xl font-bold mt-0.5 text-red-600 dark:text-red-400">{expiredCertified}</p>
          </div>
        </Card>
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-500" /> Mandatory Modules Completion % by Store
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredScores} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                <Bar dataKey="rate" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Certified Training Renewal Expiries */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Award className="h-4 w-4 text-indigo-500" /> Certified External Training Expiry Registry
        </h3>
        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Employee</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Certification Title</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
                  <th className="px-6 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {certifiedData.filter(r => branchFilter === "all" || r.profiles?.branch === branchFilter).map(r => {
                  const statusColors = {
                    Valid: "bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900",
                    Expired: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900",
                    "Expiring Soon": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900"
                  }
                  return (
                    <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-foreground leading-snug">{r.profiles?.full_name}</p>
                          <p className="text-xs text-muted-foreground">{r.profiles?.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{r.profiles?.branch}</td>
                      <td className="px-6 py-4 font-medium">{r.training_modules?.title}</td>
                      <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                        {r.expires_at ? new Date(r.expires_at).toLocaleDateString() : "No Expiry"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Badge variant="outline" className={`text-xs font-semibold ${statusColors[r.status as keyof typeof statusColors]}`}>
                          {r.status}
                        </Badge>
                      </td>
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
