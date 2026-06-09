"use client"

import { useState, useMemo } from "react"
import { useStockOrders, StockOrder } from "@/hooks/useStockOrders"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { toast } from "sonner"
import { formatDate, generateOrderMessage } from "@/lib/utils"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts"
import {
  AlertTriangle, BellRing, TrendingUp, CalendarDays, Mail, MessageCircle, Send, CheckCircle, Store,
} from "lucide-react"

export default function SupplierPatternsPage() {
  const { user } = useAuth()
  const { orders, loading, error, isSyncing, updateStatus } = useStockOrders()

  // ─── Computations ───────────────────────────────────────────────────────────

  // 1. Overdue Orders (Pending orders with next_due <= today)
  const overdueOrders = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return orders.filter(o => o.status === "Pending" && o.next_due && o.next_due <= today)
  }, [orders])

  // 2. Active Orders by Store chart data
  const storeChartData = useMemo(() => {
    const storeMap: Record<string, number> = {}
    orders.filter(o => o.status === "Pending" || o.status === "Sent").forEach(o => {
      storeMap[o.branch] = (storeMap[o.branch] || 0) + 1
    })
    return Object.entries(storeMap).map(([name, count]) => ({ name: name.replace("Ranna ", "R"), count }))
  }, [orders])

  // 3. Frequencies pie chart data
  const frequencyChartData = useMemo(() => {
    const freqMap = { Weekly: 0, Fortnightly: 0, Quarterly: 0, Annual: 0 }
    orders.forEach(o => {
      if (o.frequency in freqMap) {
        freqMap[o.frequency]++
      }
    })
    return Object.entries(freqMap).map(([name, value]) => ({ name, value })).filter(item => item.value > 0)
  }, [orders])

  // 4. Supplier metrics table data
  const supplierTableData = useMemo(() => {
    const suppliers: Record<string, {
      name: string
      frequencies: Set<string>
      completedCount: number
      lastOrdered: string | null
      contact: string
      sendVia: string
    }> = {}

    orders.forEach(o => {
      if (!suppliers[o.supplier]) {
        suppliers[o.supplier] = {
          name: o.supplier,
          frequencies: new Set(),
          completedCount: 0,
          lastOrdered: null,
          contact: o.contact,
          sendVia: o.send_via
        }
      }
      suppliers[o.supplier].frequencies.add(o.frequency)
      if (o.status === "Completed") {
        suppliers[o.supplier].completedCount++
      }
      if (o.last_ordered) {
        if (!suppliers[o.supplier].lastOrdered || o.last_ordered > suppliers[o.supplier].lastOrdered!) {
          suppliers[o.supplier].lastOrdered = o.last_ordered
        }
      }
    })

    return Object.values(suppliers).sort((a, b) => b.completedCount - a.completedCount)
  }, [orders])

  // Aggregates
  const totalOverdue = overdueOrders.length
  
  const topSupplier = useMemo(() => {
    return supplierTableData[0]?.name || "—"
  }, [supplierTableData])

  const sendMethodDistribution = useMemo(() => {
    const waCount = orders.filter(o => o.send_via === 'whatsapp').length
    const emailCount = orders.filter(o => o.send_via === 'email').length
    return waCount >= emailCount ? "WhatsApp" : "Email"
  }, [orders])

  // COLORS for pie chart
  const COLORS = ["#10b981", "#3b82f6", "#6366f1", "#8b5cf6"]

  const handleSendOrder = (order: StockOrder) => {
    const msg = generateOrderMessage(order.supplier, order.items, order.branch)
    if (order.send_via === "whatsapp") {
      window.open(`https://wa.me/${order.contact.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank")
    } else {
      window.open(`mailto:${order.contact}?subject=Stock Order — ${order.supplier}&body=${encodeURIComponent(msg)}`, "_blank")
    }
    updateStatus(order.id, "Sent")
    toast.success(`Order sent to ${order.supplier}`)
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Supplier Order Patterns" 
        description="Analyze ordering frequencies, store order distribution, and overdue order alerts." 
      />

      {!isSyncing && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `stock_orders` table does not exist. Running simulation. Apply migration script in `supabase/migrations/15_stock_orders_module.sql` to connect database.
            </p>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-red-500/10 text-red-400 rounded-lg">
            <BellRing className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Overdue Orders</p>
            <p className="text-2xl font-bold mt-0.5 text-red-400">{totalOverdue}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Top Supplier</p>
            <p className="text-lg font-bold mt-0.5 truncate max-w-[180px]" title={topSupplier}>{topSupplier}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-lg">
            <MessageCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Preferred Method</p>
            <p className="text-2xl font-bold mt-0.5">{sendMethodDistribution}</p>
          </div>
        </Card>
      </div>

      {/* Overdue Alerts Box */}
      {overdueOrders.length > 0 && (
        <Card className="border-red-200 bg-red-50/35 p-4 dark:border-red-950/45 dark:bg-red-950/10">
          <div className="flex items-center gap-2 mb-3 text-red-800 dark:text-red-400 font-semibold text-sm">
            <AlertTriangle className="h-4 w-4" /> Overdue Order Notifications ({overdueOrders.length})
          </div>
          <div className="space-y-3">
            {overdueOrders.map(o => (
              <div key={o.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-white dark:bg-slate-900 border rounded-lg gap-2">
                <div>
                  <p className="font-semibold text-sm text-foreground">{o.supplier}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Items: {o.items}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px] py-0.5">{o.branch}</Badge>
                    <Badge variant="destructive" className="text-[10px] py-0.5">Overdue since {o.next_due ? formatDate(o.next_due) : "—"}</Badge>
                  </div>
                </div>
                <Button 
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white text-xs h-8 gap-1 self-start sm:self-center font-medium"
                  onClick={() => handleSendOrder(o)}
                >
                  <Send className="h-3 w-3" /> Send Order Now
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Store className="h-4 w-4 text-indigo-500" /> Active Orders by Store
          </h3>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Loading charts...</div>
            ) : storeChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No active orders data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storeChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-indigo-500" /> Order Frequencies Distribution
          </h3>
          <div className="h-64 w-full flex flex-col justify-center">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Loading charts...</div>
            ) : frequencyChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No frequency data available</div>
            ) : (
              <div className="h-full flex flex-col sm:flex-row items-center justify-around">
                <div className="h-48 w-48 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={frequencyChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {frequencyChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2 text-xs">
                  {frequencyChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="font-medium text-foreground">{entry.name}</span>
                      <span className="text-muted-foreground">({entry.value} orders)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Supplier Patterns Table */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Supplier Profiles & Frequencies</h3>
        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Supplier</th>
                  <th className="px-4 py-2.5 font-medium">Order Frequencies</th>
                  <th className="px-4 py-2.5 font-medium text-center">Total Completed Orders</th>
                  <th className="px-4 py-2.5 font-medium text-center">Last Ordered Date</th>
                  <th className="px-4 py-2.5 font-medium text-right">Preferred Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {supplierTableData.map(s => (
                  <tr key={s.name} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-semibold text-foreground">{s.name}</td>
                    <td className="px-4 py-3 flex gap-1 flex-wrap">
                      {Array.from(s.frequencies).map(f => (
                        <Badge key={f} variant="outline" className="text-[10px] py-0.5">{f}</Badge>
                      ))}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-800 dark:text-slate-200">
                      {s.completedCount}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-mono text-muted-foreground">
                      {s.lastOrdered ? formatDate(s.lastOrdered) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground justify-end w-full">
                        {s.sendVia === "whatsapp" ? (
                          <MessageCircle className="h-3.5 w-3.5 text-green-500" />
                        ) : (
                          <Mail className="h-3.5 w-3.5 text-blue-500" />
                        )}
                        {s.contact}
                      </span>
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
