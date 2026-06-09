"use client"

import { useMemo, useState } from "react"
import { useTimesheets } from "@/hooks/useAttendance"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Users, Clock, CheckCircle2, Search, X } from "lucide-react"

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—"
  const d = new Date(iso)
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

function calcHours(start: string | null | undefined, end: string | null | undefined): string {
  if (!start || !end) return "—"
  const mins = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  if (mins <= 0) return "—"
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

function isSameDay(iso: string, date: Date): boolean {
  const d = new Date(iso)
  return d.getFullYear() === date.getFullYear() &&
    d.getMonth() === date.getMonth() &&
    d.getDate() === date.getDate()
}

function isThisWeek(iso: string): boolean {
  const now = new Date()
  const d = new Date(iso)
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  return d >= startOfWeek
}

function isThisMonth(iso: string): boolean {
  const now = new Date()
  const d = new Date(iso)
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RotaAttendancePage() {
  const { timesheets, loading } = useTimesheets()

  const [search, setSearch] = useState("")
  const [branch, setBranch] = useState("all")
  const [period, setPeriod] = useState("all")
  const [status, setStatus] = useState("all")

  const branches = useMemo(() => {
    const set = new Set(timesheets.map((t) => t.branch).filter(Boolean))
    return Array.from(set).sort() as string[]
  }, [timesheets])

  const filtered = useMemo(() => {
    const today = new Date()
    return timesheets.filter((t) => {
      const name = (t.profiles?.full_name ?? t.profiles?.email ?? "").toLowerCase()
      if (search && !name.includes(search.toLowerCase())) return false
      if (branch !== "all" && t.branch !== branch) return false
      if (status === "clocked-in" && t.clock_out !== null) return false
      if (status === "completed" && t.clock_out === null) return false
      if (period === "today" && !isSameDay(t.clock_in, today)) return false
      if (period === "week" && !isThisWeek(t.clock_in)) return false
      if (period === "month" && !isThisMonth(t.clock_in)) return false
      return true
    })
  }, [timesheets, search, branch, status, period])

  const totalRecords = filtered.length
  const clockedIn = filtered.filter((t) => t.clock_out === null).length
  const completed = filtered.filter((t) => t.clock_out !== null).length
  const hasFilters = search !== "" || branch !== "all" || period !== "all" || status !== "all"

  function clearFilters() {
    setSearch("")
    setBranch("all")
    setPeriod("all")
    setStatus("all")
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Rota & Attendance"
        description="View and filter attendance records across all stores."
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search staff..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 w-[160px] text-sm"
            />
          </div>

          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger className="h-8 w-[140px] text-sm">
              <SelectValue placeholder="All Branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {branches.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-8 w-[120px] text-sm">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-8 w-[120px] text-sm">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="clocked-in">Clocked In</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 px-2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </PageHeader>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalRecords}</p>
              <p className="text-xs text-muted-foreground">Total Records</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="bg-emerald-500/10 p-2 rounded-lg">
              <Clock className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{clockedIn}</p>
              <p className="text-xs text-muted-foreground">Currently Clocked In</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="bg-slate-500/10 p-2 rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-slate-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completed}</p>
              <p className="text-xs text-muted-foreground">Completed Shifts</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Table + Filters ── */}
      {loading ? (
        <TableSkeleton />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Name</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time In</TableHead>
                <TableHead>Time Out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                    No records match the selected filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      {t.profiles?.full_name ?? t.profiles?.email ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.branch ?? "—"}</TableCell>
                    <TableCell className="text-sm">{formatDate(t.clock_in)}</TableCell>
                    <TableCell className="text-sm">{formatTime(t.clock_in)}</TableCell>
                    <TableCell className="text-sm">{formatTime(t.clock_out)}</TableCell>
                    <TableCell className="text-sm font-medium">{calcHours(t.clock_in, t.clock_out)}</TableCell>
                    <TableCell>
                      {t.clock_out === null ? (
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs" variant="outline">
                          Clocked In
                        </Badge>
                      ) : (
                        <Badge className="bg-slate-50 text-slate-600 border-slate-200 text-xs" variant="outline">
                          Completed
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
