"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_BRANCHES, MOCK_DOCUMENTS, MOCK_LOGS, MOCK_ORDERS, MOCK_NOTIFICATIONS } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateTime } from "@/lib/utils"
import { FileText, ShoppingCart, Bell, TrendingUp, Clock, MapPin, ClipboardList } from "lucide-react"

interface DashboardStats { expiringDocs: number; pendingLogs: number; openOrders: number; unreadAlerts: number }
interface BranchOverview { branch: any; expiringDocs: number; todayLogs: number; pendingOrders: number }
interface RecentActivity { id: string; message: string; time: string; branch?: string }

export default function DashboardPage() {
  const { user } = useAuth()
  const { selectedBranch, branches } = useBranch()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [branchOverviews, setBranchOverviews] = useState<BranchOverview[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    if (USE_MOCK) {
      loadMockData()
    } else {
      fetchRealData()
    }
  }, [user, selectedBranch])

  const loadMockData = () => {
    const today = new Date().toISOString().split("T")[0]
    const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    setStats({
      expiringDocs: MOCK_DOCUMENTS.filter((d) => d.expiry_date && d.expiry_date <= in30 && d.expiry_date >= today).length,
      pendingLogs: MOCK_LOGS.filter((l) => l.submitted_at.startsWith(today)).length,
      openOrders: MOCK_ORDERS.filter((o) => o.status === "pending").length,
      unreadAlerts: MOCK_NOTIFICATIONS.filter((n) => !n.is_read).length,
    })
    setBranchOverviews(MOCK_BRANCHES.map((branch) => ({
      branch,
      expiringDocs: MOCK_DOCUMENTS.filter((d) => d.branch_id === branch.id && d.expiry_date && d.expiry_date <= in30 && d.expiry_date >= today).length,
      todayLogs: MOCK_LOGS.filter((l) => l.branch_id === branch.id && l.submitted_at.startsWith(today)).length,
      pendingOrders: MOCK_ORDERS.filter((o) => o.branch_id === branch.id && o.status === "pending").length,
    })))
    setRecentActivity(MOCK_LOGS.slice(0, 8).map((l) => ({ id: l.id, message: `${l.form_type} submitted`, time: l.submitted_at, branch: l.branches.name })))
    setLoading(false)
  }

  const fetchRealData = async () => {
    setLoading(true)
    const supabase = createClient()
    const branchFilter = user?.role === "admin" ? null : selectedBranch?.id
    const today = new Date().toISOString().split("T")[0]
    const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    let docsQ = supabase.from("documents").select("id", { count: "exact" }).lte("expiry_date", in30).gte("expiry_date", today)
    if (branchFilter) docsQ = docsQ.eq("branch_id", branchFilter)
    const { count: expiringDocs } = await docsQ

    let logsQ = supabase.from("log_entries").select("id", { count: "exact" }).gte("submitted_at", today)
    if (branchFilter) logsQ = logsQ.eq("branch_id", branchFilter)
    const { count: todayLogs } = await logsQ

    let ordersQ = supabase.from("stock_orders").select("id", { count: "exact" }).eq("status", "pending")
    if (branchFilter) ordersQ = ordersQ.eq("branch_id", branchFilter)
    const { count: openOrders } = await ordersQ

    const { count: unreadAlerts } = await supabase.from("notifications").select("id", { count: "exact" }).eq("user_id", user!.id).eq("is_read", false)

    setStats({ expiringDocs: expiringDocs || 0, pendingLogs: todayLogs || 0, openOrders: openOrders || 0, unreadAlerts: unreadAlerts || 0 })

    if (user?.role === "admin") {
      const overviews: BranchOverview[] = await Promise.all(
        branches.map(async (branch) => {
          const { count: docs } = await supabase.from("documents").select("id", { count: "exact" }).eq("branch_id", branch.id).lte("expiry_date", in30).gte("expiry_date", today)
          const { count: logs } = await supabase.from("log_entries").select("id", { count: "exact" }).eq("branch_id", branch.id).gte("submitted_at", today)
          const { count: orders } = await supabase.from("stock_orders").select("id", { count: "exact" }).eq("branch_id", branch.id).eq("status", "pending")
          return { branch, expiringDocs: docs || 0, todayLogs: logs || 0, pendingOrders: orders || 0 }
        })
      )
      setBranchOverviews(overviews)
    }

    let actQ = supabase.from("log_entries").select("id, form_type, submitted_at, branches(name)").order("submitted_at", { ascending: false }).limit(8)
    if (branchFilter) actQ = actQ.eq("branch_id", branchFilter)
    const { data: logs } = await actQ
    setRecentActivity((logs || []).map((l: any) => ({ id: l.id, message: `${l.form_type} submitted`, time: l.submitted_at, branch: l.branches?.name })))
    setLoading(false)
  }

  const statCards = [
    { label: "Docs Expiring (30d)", value: stats?.expiringDocs, icon: FileText, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Today's Log Submissions", value: stats?.pendingLogs, icon: Clock, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Open Orders", value: stats?.openOrders, icon: ShoppingCart, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Unread Alerts", value: stats?.unreadAlerts, icon: Bell, color: "text-red-600", bg: "bg-red-50" },
  ]

  return (
    <div>
      <PageHeader title="Dashboard" description={`Welcome back, ${user?.name}. Here's your operations overview.`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-2 ${card.bg}`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div>
                  {loading ? <Skeleton className="h-7 w-10 mb-1" /> : <p className="text-2xl font-bold">{card.value}</p>}
                  <p className="text-xs text-muted-foreground leading-tight">{card.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {user?.role === "admin" && (
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MapPin className="h-4 w-4" /> Branch Overview</CardTitle></CardHeader>
            <CardContent>
              {loading ? <div className="space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-muted-foreground text-xs">
                        <th className="text-left pb-2 font-medium">Branch</th>
                        <th className="text-center pb-2 font-medium">Expiring Docs</th>
                        <th className="text-center pb-2 font-medium">Today's Logs</th>
                        <th className="text-center pb-2 font-medium">Open Orders</th>
                        <th className="text-center pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branchOverviews.map(({ branch, expiringDocs, todayLogs, pendingOrders }) => (
                        <tr key={branch.id} className="border-b last:border-0">
                          <td className="py-3 font-medium">{branch.name}</td>
                          <td className="py-3 text-center"><span className={expiringDocs > 0 ? "text-amber-600 font-semibold" : ""}>{expiringDocs}</span></td>
                          <td className="py-3 text-center">{todayLogs}</td>
                          <td className="py-3 text-center"><span className={pendingOrders > 0 ? "text-purple-600 font-semibold" : ""}>{pendingOrders}</span></td>
                          <td className="py-3 text-center">
                            {expiringDocs > 0 || pendingOrders > 0
                              ? <Badge variant="warning">Needs Attention</Badge>
                              : <Badge variant="success">All Clear</Badge>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className={user?.role === "admin" ? "" : "lg:col-span-2"}>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4" /> Recent Activity</CardTitle></CardHeader>
          <CardContent>
            {loading ? <div className="space-y-3">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              : recentActivity.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">No recent activity</p>
              : (
                <div className="space-y-3">
                  {recentActivity.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 text-sm">
                      <div className="rounded-full bg-blue-100 p-1.5 mt-0.5 shrink-0">
                        <ClipboardList className="h-3 w-3 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{a.message}</p>
                        {a.branch && <p className="text-xs text-muted-foreground">{a.branch}</p>}
                      </div>
                      <p className="text-xs text-muted-foreground shrink-0">{formatDateTime(a.time)}</p>
                    </div>
                  ))}
                </div>
              )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Submit Log Form",  href: "/logs",      color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
                { label: "Upload Document",  href: "/documents", color: "bg-green-50 text-green-700 hover:bg-green-100" },
                { label: "Log Visitor",      href: "/visitors",  color: "bg-purple-50 text-purple-700 hover:bg-purple-100" },
                { label: "Send Order",       href: "/orders",    color: "bg-amber-50 text-amber-700 hover:bg-amber-100" },
              ].map((a) => (
                <a key={a.href} href={a.href} className={`${a.color} rounded-lg p-3 text-sm font-medium transition-colors text-center`}>{a.label}</a>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
