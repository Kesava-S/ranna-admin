"use client"

import { useMemo } from "react"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts"
import {
  FileText, ShoppingCart, AlertTriangle, Clock,
  TrendingUp, MapPin, ClipboardList, CheckCircle2, XCircle,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { useMockData } from "@/hooks/useMockData"
import { PageHeader } from "@/components/shared/PageHeader"
import { StaffDashboard } from "./StaffDashboard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { BRANCHES, TRAINING_MODULES } from "@/lib/mock-data"
import { formatDateTime, getExpiryStatus, todayISO } from "@/lib/utils"

// ── Chart palette (bottle green family — cohesive warm tones) ────────────
const C = {
  green:     "hsl(158,42%,20%)",   // deep bottle green — primary
  greenMid:  "hsl(158,35%,38%)",   // mid green
  greenLight:"hsl(158,28%,58%)",   // light sage green
  stone:     "hsl(140,10%,68%)",   // warm stone grey
  champagne: "hsl(42,38%,68%)",    // antique champagne
  parchment: "hsl(43,22%,88%)",    // parchment / muted fill
}

const PIE_COLORS = [C.green, C.greenMid, C.greenLight, C.champagne, C.stone]

// Tooltip shared style
const TooltipStyle = {
  contentStyle: {
    background: "hsl(43,22%,98%)",
    border: "1px solid hsl(140,10%,85%)",
    borderRadius: "0.5rem",
    fontSize: "0.75rem",
    boxShadow: "0 4px 12px rgba(0,0,0,0.07)",
  },
  labelStyle: { fontWeight: 600, color: "hsl(160,18%,9%)", marginBottom: 2 },
}

import { usePageLoad } from "@/hooks/usePageLoad"
import { CardSkeleton } from "@/components/shared/CardSkeleton"

function AdminManagerDashboard() {
  const isLoading = usePageLoad()
  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const { documents, logs, stockOrders, staff, trainingCompletions } = useMockData()

  const today   = todayISO()
  const in30    = new Date(Date.now() + 30 * 86_400_000).toISOString().split("T")[0]
  const in7     = new Date(Date.now() +  7 * 86_400_000).toISOString().split("T")[0]

  const isAdmin  = user?.role === "admin"
  const myBranch = user?.branch

  const visibleDocs   = isAdmin ? documents   : documents.filter(d => d.branch === myBranch)
  const visibleOrders = isAdmin ? stockOrders : stockOrders.filter(o => o.branch === myBranch || o.branch === "All Branches")
  const visibleLogs   = isAdmin ? logs        : logs.filter(l => l.branch === myBranch)

  // ── KPI counts ─────────────────────────────────────────────────────────
  const expiringDocs   = visibleDocs.filter(d => d.expiry_date && d.expiry_date >= today && d.expiry_date <= in30).length
  const expiredDocs    = visibleDocs.filter(d => d.expiry_date && d.expiry_date < today).length
  const ordersThisWeek = visibleOrders.filter(o => o.next_due >= today && o.next_due <= in7).length
  const logsDueToday   = visibleLogs.filter(l => l.date === today).length

  // Training overdue — staff with < 50% completion
  const overdueTraining = staff.filter(s => {
    const completed = trainingCompletions.filter(tc => tc.staff_id === s.id && tc.acknowledged).length
    return completed / TRAINING_MODULES.length < 0.5
  }).length

  const kpis = [
    {
      label: "Docs Expiring (30d)", value: expiringDocs,
      icon: FileText, bg: "bg-amber-50", iconColor: "text-amber-600",
      badge: expiringDocs > 0 ? "warning" : "success",
    },
    {
      label: "Expired Documents", value: expiredDocs,
      icon: XCircle, bg: "bg-red-50", iconColor: "text-red-600",
      badge: expiredDocs > 0 ? "danger" : "success",
    },
    {
      label: "Orders Due (7d)", value: ordersThisWeek,
      icon: ShoppingCart, bg: "bg-violet-50", iconColor: "text-violet-600",
      badge: ordersThisWeek > 0 ? "warning" : "success",
    },
    {
      label: "Training Overdue", value: overdueTraining,
      icon: AlertTriangle, bg: "bg-rose-50", iconColor: "text-rose-600",
      badge: overdueTraining > 0 ? "danger" : "success",
    },
  ] as const

  // ── Document status breakdown (pie) ────────────────────────────────────
  const docStatusData = useMemo(() => {
    const valid    = visibleDocs.filter(d => getExpiryStatus(d.expiry_date) === "valid").length
    const expiring = visibleDocs.filter(d => getExpiryStatus(d.expiry_date) === "expiring").length
    const expired2 = visibleDocs.filter(d => getExpiryStatus(d.expiry_date) === "expired").length
    return [
      { name: "Valid",          value: valid,    color: C.green      },
      { name: "Expiring Soon",  value: expiring, color: C.champagne  },
      { name: "Expired",        value: expired2, color: C.stone      },
    ].filter(d => d.value > 0)
  }, [visibleDocs])

  // ── Log submissions per day — last 7 days (area chart) ─────────────────
  const logTrendData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86_400_000)
      const iso = d.toISOString().split("T")[0]
      const label = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })
      const count = visibleLogs.filter(l => l.date === iso).length
      return { date: label, Submissions: count }
    })
    return days
  }, [visibleLogs])

  // ── Stock order status per branch (bar chart) ───────────────────────────
  const ordersByBranch = useMemo(() => {
    const branches = isAdmin ? BRANCHES : BRANCHES.filter(b => b.name === myBranch)
    return branches.map(b => ({
      branch: b.name.length > 10 ? b.name.slice(0, 10) + "…" : b.name,
      Pending: stockOrders.filter(o => o.branch === b.name && o.status === "Pending").length,
      Sent:    stockOrders.filter(o => o.branch === b.name && o.status === "Sent").length,
    }))
  }, [stockOrders, isAdmin, myBranch])

  // ── Training completion per branch (bar chart) ──────────────────────────
  const trainingByBranch = useMemo(() => {
    const branches = isAdmin ? BRANCHES : BRANCHES.filter(b => b.name === myBranch)
    return branches.map(b => {
      const branchStaff = staff.filter(s => s.branch === b.name)
      if (branchStaff.length === 0) return { branch: b.name, pct: 0 }
      const totalPossible = branchStaff.length * TRAINING_MODULES.length
      const totalDone     = branchStaff.reduce((sum, s) => {
        return sum + trainingCompletions.filter(tc => tc.staff_id === s.id && tc.acknowledged).length
      }, 0)
      return {
        branch: b.name.length > 10 ? b.name.slice(0, 10) + "…" : b.name,
        "Completion %": totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0,
      }
    })
  }, [staff, trainingCompletions, isAdmin, myBranch])

  // ── Recent activity ────────────────────────────────────────────────────
  const recentActivity = useMemo(() =>
    [...visibleLogs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 8),
    [visibleLogs]
  )

  // ── Branch overview ────────────────────────────────────────────────────
  const branchOverviews = useMemo(() => {
    const branches = isAdmin ? BRANCHES : BRANCHES.filter(b => b.name === myBranch)
    return branches.map(b => {
      const bDocs    = documents.filter(d => d.branch === b.name)
      const expiring = bDocs.filter(d => getExpiryStatus(d.expiry_date) === "expiring").length
      const expired2 = bDocs.filter(d => getExpiryStatus(d.expiry_date) === "expired").length
      const pending  = stockOrders.filter(o => o.branch === b.name && o.status === "Pending").length
      const health   = expired2 > 0 ? "critical" : expiring > 0 || pending > 0 ? "attention" : "good"
      return { branch: b, expiring, expired: expired2, pending, health }
    })
  }, [documents, stockOrders, isAdmin, myBranch])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          description="Loading operational overview..."
        />
        <CardSkeleton />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${user?.name ?? ""}. Here's your operational overview.`}
      />

      {/* ── KPI Cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.label} className="relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">{k.label}</p>
                  <p className="text-3xl font-bold tracking-tight">{k.value}</p>
                </div>
                <div className={`${k.bg} rounded-xl p-2.5`}>
                  <k.icon className={`h-5 w-5 ${k.iconColor}`} />
                </div>
              </div>
              <div className="mt-3">
                <StatusBadge status={k.value === 0 ? "Valid" : k.badge === "danger" ? "Expired" : k.badge === "warning" ? "Expiring Soon" : "Valid"} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Charts row 1 ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Log submission trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-primary" />
              Log Submissions — Last 7 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={logTrendData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="logGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={C.green} stopOpacity={0.20} />
                    <stop offset="95%" stopColor={C.green} stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.parchment} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(160,8%,48%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(20,8%,50%)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...TooltipStyle} />
                <Area type="monotone" dataKey="Submissions" stroke={C.green} strokeWidth={2} fill="url(#logGrad)" dot={{ fill: C.green, r: 3 }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Document status pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Document Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={docStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {docStatusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip {...TooltipStyle} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── Charts row 2 ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Stock orders per branch */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" />
              Stock Orders by Branch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ordersByBranch} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.parchment} vertical={false} />
                <XAxis dataKey="branch" tick={{ fontSize: 10, fill: "hsl(160,8%,48%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(20,8%,50%)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...TooltipStyle} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Pending" fill={C.greenLight} radius={[3,3,0,0]} />
                <Bar dataKey="Sent"    fill={C.green}     radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Training completion per branch */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Training Completion by Branch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={trainingByBranch} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.parchment} vertical={false} />
                <XAxis dataKey="branch" tick={{ fontSize: 10, fill: "hsl(160,8%,48%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(20,8%,50%)" }} axisLine={false} tickLine={false} domain={[0,100]} unit="%" />
                <Tooltip {...TooltipStyle} formatter={(v) => [`${v}%`, "Completion"]} />
                <Bar dataKey="Completion %" fill={C.green} radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── Bottom row ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Branch overview table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Branch Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-xs">
                    <th className="text-left pb-2 font-medium">Branch</th>
                    <th className="text-center pb-2 font-medium">Expiring</th>
                    <th className="text-center pb-2 font-medium">Expired</th>
                    <th className="text-center pb-2 font-medium">Pending Orders</th>
                    <th className="text-center pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {branchOverviews.map(({ branch, expiring, expired, pending, health }) => (
                    <tr key={branch.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 font-medium">{branch.name}</td>
                      <td className="py-2.5 text-center">
                        <span className={expiring > 0 ? "font-semibold text-amber-600" : "text-muted-foreground"}>{expiring}</span>
                      </td>
                      <td className="py-2.5 text-center">
                        <span className={expired > 0 ? "font-semibold text-red-600" : "text-muted-foreground"}>{expired}</span>
                      </td>
                      <td className="py-2.5 text-center">
                        <span className={pending > 0 ? "font-semibold text-violet-600" : "text-muted-foreground"}>{pending}</span>
                      </td>
                      <td className="py-2.5 text-center">
                        {health === "critical"   && <Badge variant="danger">Critical</Badge>}
                        {health === "attention"  && <Badge variant="warning">Attention</Badge>}
                        {health === "good"       && <Badge variant="success">Good</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No recent activity</p>
            ) : (
              <div className="space-y-3">
                {recentActivity.map(a => (
                  <div key={a.id} className="flex items-start gap-2.5 text-xs">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground leading-snug truncate">{a.form_type}</p>
                      <p className="text-muted-foreground">{a.branch} · {a.submitted_by}</p>
                    </div>
                    <p className="text-muted-foreground shrink-0 tabular-nums">{a.date}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  if (user?.role === "staff") return <StaffDashboard name={user?.name} />
  return <AdminManagerDashboard />
}
