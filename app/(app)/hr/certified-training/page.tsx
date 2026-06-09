"use client"

import { useEffect, useState } from "react"
import { useCertifiedTraining, type CertifiedTrainingRecord } from "@/hooks/useHR"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  Search, ExternalLink, GraduationCap, ShieldCheck,
  AlertTriangle, CheckCircle2, XCircle, CalendarDays,
} from "lucide-react"

function getTrainingStatus(record: CertifiedTrainingRecord): { label: string; color: string } {
  if (!record.completed_at) return { label: "Pending", color: "bg-slate-100 text-slate-600 border-slate-200" }
  if (!record.expires_at) return { label: "Valid", color: "bg-emerald-50 text-emerald-700 border-emerald-200" }

  const now = new Date()
  const expiry = new Date(record.expires_at)
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

  if (expiry < now) return { label: "Expired", color: "bg-red-50 text-red-700 border-red-200" }
  if (expiry < thirtyDaysFromNow) return { label: "Expiring Soon", color: "bg-amber-50 text-amber-700 border-amber-200" }
  return { label: "Valid", color: "bg-emerald-50 text-emerald-700 border-emerald-200" }
}

export default function CertifiedTrainingPage() {
  const { user } = useAuth()
  const { records, loading, fetchRecords } = useCertifiedTraining()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [branchFilter, setBranchFilter] = useState("all")

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  const enrichedRecords = records.map(r => ({
    ...r,
    trainingStatus: getTrainingStatus(r),
  }))

  const filteredRecords = enrichedRecords.filter(r => {
    const matchesSearch = !search ||
      (r.profiles?.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.training_modules?.title || "").toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || r.trainingStatus.label === statusFilter
    const matchesBranch = branchFilter === "all" || r.profiles?.branch === branchFilter
    return matchesSearch && matchesStatus && matchesBranch
  })

  const validCount = enrichedRecords.filter(r => r.trainingStatus.label === "Valid").length
  const expiringCount = enrichedRecords.filter(r => r.trainingStatus.label === "Expiring Soon").length
  const expiredCount = enrichedRecords.filter(r => r.trainingStatus.label === "Expired").length
  const pendingCount = enrichedRecords.filter(r => r.trainingStatus.label === "Pending").length
  const compliancePct = enrichedRecords.length > 0
    ? Math.round((validCount / enrichedRecords.length) * 100)
    : 0

  const branches = [...new Set(records.map(r => r.profiles?.branch).filter(Boolean))] as string[]

  return (
    <div className="space-y-6">
      <PageHeader title="Certified Training Tracker" description="Track certified training completions, expiry dates, and compliance across all stores." />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center"><GraduationCap className="h-4 w-4 text-primary" /></div>
              <div><p className="text-2xl font-bold">{enrichedRecords.length}</p><p className="text-xs text-muted-foreground">Total</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/10 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>
              <div><p className="text-2xl font-bold">{validCount}</p><p className="text-xs text-muted-foreground">Valid</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center"><AlertTriangle className="h-4 w-4 text-amber-600" /></div>
              <div><p className="text-2xl font-bold">{expiringCount}</p><p className="text-xs text-muted-foreground">Expiring</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-red-500/10 flex items-center justify-center"><XCircle className="h-4 w-4 text-red-600" /></div>
              <div><p className="text-2xl font-bold">{expiredCount}</p><p className="text-xs text-muted-foreground">Expired</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-blue-500/10 flex items-center justify-center"><ShieldCheck className="h-4 w-4 text-blue-600" /></div>
              <div><p className="text-2xl font-bold">{compliancePct}%</p><p className="text-xs text-muted-foreground">Compliant</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expired banner */}
      {expiredCount > 0 && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
          <p className="text-sm text-red-800">
            <span className="font-medium">{expiredCount} certified training{expiredCount > 1 ? "s have" : " has"} expired.</span> Please arrange renewals as soon as possible.
          </p>
        </div>
      )}

      {/* Filters + Table */}
      <Card>
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center bg-muted/5">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search staff or module..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[160px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Valid">Valid</SelectItem>
              <SelectItem value="Expiring Soon">Expiring Soon</SelectItem>
              <SelectItem value="Expired">Expired</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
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
                  <th className="px-6 py-3 font-medium">Staff Member</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Training Module</th>
                  <th className="px-6 py-3 font-medium">Completed</th>
                  <th className="px-6 py-3 font-medium">Expiry</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRecords.map(r => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium">{r.profiles?.full_name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">{r.profiles?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{r.profiles?.branch || "—"}</td>
                    <td className="px-6 py-4 font-medium">{r.training_modules?.title || "Unknown"}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {r.completed_at ? new Date(r.completed_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-6 py-4">
                      {r.expires_at ? (
                        <span className="flex items-center gap-1 text-xs">
                          <CalendarDays className="h-3 w-3" />
                          {new Date(r.expires_at).toLocaleDateString()}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`text-xs ${r.trainingStatus.color}`}>
                        {r.trainingStatus.label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {r.certificate_url ? (
                        <Button variant="outline" size="sm" className="h-7 px-2 text-xs" asChild>
                          <a href={r.certificate_url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3 mr-1" /> View
                          </a>
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">No cert</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No certified training records found.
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
