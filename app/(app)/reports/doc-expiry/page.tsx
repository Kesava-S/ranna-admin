"use client"

import { useState, useEffect, useMemo } from "react"
import { useDocuments } from "@/hooks/useDocuments"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  FolderOpen, AlertTriangle, ShieldCheck, CalendarRange, Clock, Search,
} from "lucide-react"

export default function DocumentExpiryReportPage() {
  const { user } = useAuth()
  const { documents, loading, fetchDocuments } = useDocuments()
  const [branchFilter, setBranchFilter] = useState("all")
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Process Document Dates
  const processedDocs = useMemo(() => {
    return documents.map(d => {
      const isExpired = d.expires_at && new Date(d.expires_at) < new Date()
      const isExpiringSoon = d.expires_at && !isExpired && new Date(d.expires_at) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      
      let status = "Valid"
      if (isExpired) status = "Expired"
      else if (isExpiringSoon) status = "Expiring Soon"

      let daysRemaining = null
      if (d.expires_at) {
        const diff = new Date(d.expires_at).getTime() - Date.now()
        daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24))
      }

      return {
        ...d,
        status,
        daysRemaining
      }
    })
  }, [documents])

  const filteredDocs = useMemo(() => {
    return processedDocs.filter(d => {
      const matchesSearch = !search || d.title.toLowerCase().includes(search.toLowerCase())
      const matchesBranch = branchFilter === "all" || d.branch === branchFilter
      return matchesSearch && matchesBranch
    })
  }, [processedDocs, search, branchFilter])

  // Summary Metrics
  const totalCount = filteredDocs.length
  const expiredCount = filteredDocs.filter(d => d.status === "Expired").length
  const expiringCount = filteredDocs.filter(d => d.status === "Expiring Soon").length
  const validCount = totalCount - expiredCount - expiringCount

  // Aggregated Chart Data: Expiry status by Category
  const chartData = useMemo(() => {
    const catMap: Record<string, { name: string; expired: number; expiring: number; valid: number }> = {}
    
    filteredDocs.forEach(d => {
      const cat = d.category || "Other"
      if (!catMap[cat]) {
        catMap[cat] = { name: cat, expired: 0, expiring: 0, valid: 0 }
      }
      if (d.status === "Expired") catMap[cat].expired++
      else if (d.status === "Expiring Soon") catMap[cat].expiring++
      else catMap[cat].valid++
    })

    return Object.values(catMap)
  }, [filteredDocs])

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Document Expiry Report" 
          description="Track active document metrics, expired licences, and renewal timelines across stores." 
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <FolderOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Audited Docs</p>
            <p className="text-2xl font-bold mt-0.5">{totalCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-red-500/10 text-red-500 rounded-lg">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Expired Documents</p>
            <p className="text-2xl font-bold mt-0.5 text-red-600 dark:text-red-400">{expiredCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Expiring Soon (30 Days)</p>
            <p className="text-2xl font-bold mt-0.5 text-amber-600 dark:text-amber-400">{expiringCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Valid Documents</p>
            <p className="text-2xl font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">{validCount}</p>
          </div>
        </Card>
      </div>

      {/* Expiry Categories Chart */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-emerald-500" /> Expiry Distribution by Document Category
          </h3>
          <div className="h-72 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Loading charts...</div>
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No documents found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="valid" name="Valid" stackId="a" fill="#10b981" />
                  <Bar dataKey="expiring" name="Expiring Soon" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="expired" name="Expired" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Document Registry Table */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-indigo-500" /> Critical Expiry Audit Log
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search document name..." 
              value={search} 
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} 
              className="pl-9 h-8 text-xs bg-background" 
            />
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={4} columns={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Document Title</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
                  <th className="px-6 py-3 font-medium text-center">Days Remaining</th>
                  <th className="px-6 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDocs.map(doc => {
                  const statusColors = {
                    Valid: "bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900",
                    Expired: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900",
                    "Expiring Soon": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900"
                  }
                  
                  return (
                    <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground">{doc.title}</td>
                      <td className="px-6 py-4 text-muted-foreground">{doc.category}</td>
                      <td className="px-6 py-4">{doc.branch || "All Branches"}</td>
                      <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                        {doc.expires_at ? new Date(doc.expires_at).toLocaleDateString() : "No Expiry"}
                      </td>
                      <td className="px-6 py-4 text-center font-medium text-xs">
                        {doc.daysRemaining !== null ? (
                          doc.daysRemaining < 0 ? (
                            <span className="text-red-600 font-bold">Expired</span>
                          ) : (
                            <span className={doc.daysRemaining <= 30 ? "text-amber-600 font-bold" : "text-slate-650"}>
                              {doc.daysRemaining} days left
                            </span>
                          )
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Badge variant="outline" className={`text-xs font-semibold ${statusColors[doc.status as keyof typeof statusColors]}`}>
                          {doc.status}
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
