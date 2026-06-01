"use client"

import { useState } from "react"
import Link from "next/link"
import { FileText, ShoppingCart, Bell, Clock, MapPin, TrendingUp, ClipboardList, Plus } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { useMockData } from "@/hooks/useMockData"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { UploadModal } from "@/components/shared/UploadModal"
import { BRANCHES, DOCUMENTS } from "@/lib/mock-data"
import { formatDateTime, getExpiryStatus, todayISO } from "@/lib/utils"

export default function DashboardPage() {
  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const { documents, logs, stockOrders, addDocument } = useMockData()
  const [uploadOpen, setUploadOpen] = useState(false)

  const today = todayISO()
  const in30  = new Date(Date.now() + 30 * 86400_000).toISOString().split("T")[0]

  const visibleDocs   = user?.role === "admin" ? documents : documents.filter(d => d.branch === user?.branch)
  const visibleLogs   = user?.role === "admin" ? logs      : logs.filter(l => l.branch === user?.branch)
  const visibleOrders = user?.role === "admin" ? stockOrders : stockOrders.filter(o => o.branch === user?.branch || o.branch === "All Branches")

  const expiringDocs   = visibleDocs.filter(d => d.expiry_date && d.expiry_date >= today && d.expiry_date <= in30).length
  const logsDueToday   = visibleLogs.filter(l => l.date === today).length
  const ordersThisWeek = visibleOrders.filter(o => o.next_due >= today && o.next_due <= in30).length
  const trainingOverdue = 3 // hardcoded based on mock data

  const LEGAL_CATEGORIES = ["Company Information","Food Business Registration","Insurance","Waste & Carrier","Building H&S Certificates","Banking & EPOS","Web & Copyright","Third Party Orders","Suppliers & Vehicles","Utilities","Licensing"]

  const branchOverviews = (user?.role === "admin" ? BRANCHES : BRANCHES.filter(b => b.name === user?.branch)).map(branch => {
    const bDocs   = documents.filter(d => d.branch === branch.name)
    const bOrders = stockOrders.filter(o => o.branch === branch.name)
    const expiring = bDocs.filter(d => d.expiry_date && d.expiry_date >= today && d.expiry_date <= in30).length
    const pending  = bOrders.filter(o => o.status === "Pending").length
    return { branch, expiring, pending }
  })

  const recentActivity = [...visibleLogs].slice(0, 10)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${user?.name ?? ""}. Here's your operations overview.`}
      >
        <Button size="sm" onClick={() => setUploadOpen(true)}>
          <Plus className="h-4 w-4 mr-1" /> Upload Document
        </Button>
      </PageHeader>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Docs Expiring (30d)", value: expiringDocs,   icon: FileText,      color: "text-amber-600", bg: "bg-amber-50"  },
          { label: "Logs Due Today",       value: logsDueToday,  icon: Clock,         color: "text-blue-600",  bg: "bg-blue-50"   },
          { label: "Orders This Week",     value: ordersThisWeek,icon: ShoppingCart,  color: "text-purple-600",bg: "bg-purple-50" },
          { label: "Training Overdue",     value: trainingOverdue,icon: Bell,         color: "text-red-600",   bg: "bg-red-50"    },
        ].map(card => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-2 ${card.bg}`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{card.value}</p>
                  <p className="text-xs text-muted-foreground leading-tight">{card.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Branch overview */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MapPin className="h-4 w-4" /> Branch Overview</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-xs">
                    <th className="text-left pb-2 font-medium">Branch</th>
                    <th className="text-center pb-2 font-medium">Expiring Docs</th>
                    <th className="text-center pb-2 font-medium">Pending Orders</th>
                    <th className="text-center pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {branchOverviews.map(({ branch, expiring, pending }) => (
                    <tr key={branch.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{branch.name}</td>
                      <td className="py-3 text-center"><span className={expiring > 0 ? "text-amber-600 font-semibold" : ""}>{expiring}</span></td>
                      <td className="py-3 text-center"><span className={pending > 0 ? "text-purple-600 font-semibold" : ""}>{pending}</span></td>
                      <td className="py-3 text-center">
                        {expiring > 0 || pending > 0
                          ? <Badge variant="warning">Needs Attention</Badge>
                          : <Badge variant="success">All Clear</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: "+ Upload Document", href: "#",            color: "bg-green-50 text-green-700 hover:bg-green-100",  onClick: () => setUploadOpen(true) },
              { label: "+ Fill Log Form",   href: "/logs/compliance/visitor-logbook", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
              { label: "+ Send Order",      href: "/stock-orders", color: "bg-purple-50 text-purple-700 hover:bg-purple-100" },
            ].map(a => (
              a.onClick
                ? <button key={a.label} onClick={a.onClick} className={`${a.color} rounded-lg p-3 text-sm font-medium transition-colors w-full text-left`}>{a.label}</button>
                : <Link key={a.label} href={a.href} className={`${a.color} rounded-lg p-3 text-sm font-medium transition-colors block`}>{a.label}</Link>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4" /> Recent Activity</CardTitle></CardHeader>
          <CardContent>
            {recentActivity.length === 0
              ? <p className="text-sm text-muted-foreground text-center py-8">No recent activity</p>
              : (
                <div className="space-y-3">
                  {recentActivity.map(a => (
                    <div key={a.id} className="flex items-start gap-3 text-sm">
                      <div className="rounded-full bg-blue-100 p-1.5 mt-0.5 shrink-0">
                        <ClipboardList className="h-3 w-3 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{a.form_type} submitted</p>
                        <p className="text-xs text-muted-foreground">{a.branch} · {a.submitted_by}</p>
                      </div>
                      <p className="text-xs text-muted-foreground shrink-0">{a.date}</p>
                    </div>
                  ))}
                </div>
              )}
          </CardContent>
        </Card>
      </div>

      <UploadModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        categories={LEGAL_CATEGORIES}
        onUpload={doc => addDocument(doc as any)}
      />
    </div>
  )
}
