"use client"

import { useState, useMemo } from "react"
import { useStockOrders } from "@/hooks/useStockOrders"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  ShoppingCart, Send, CheckCircle, PackageOpen, Store, AlertTriangle, TrendingUp,
} from "lucide-react"

export default function OrderStockReportPage() {
  const { orders, loading, isSyncing } = useStockOrders()
  const [branchFilter, setBranchFilter] = useState("all")

  const filteredOrders = useMemo(() => {
    return orders.filter(o => branchFilter === "all" || o.branch === branchFilter)
  }, [orders, branchFilter])

  // Summary Metrics
  const totalOrders = filteredOrders.length
  const completedOrders = filteredOrders.filter(o => o.status === "Completed").length
  const activeOrders = filteredOrders.filter(o => o.status === "Pending" || o.status === "Sent").length
  const cancelledOrders = filteredOrders.filter(o => o.status === "Cancelled").length

  // Aggregated charts: Orders by Store
  const storeOrderData = useMemo(() => {
    const storeMap: Record<string, number> = {}
    filteredOrders.forEach(o => {
      storeMap[o.branch] = (storeMap[o.branch] || 0) + 1
    })
    return Object.entries(storeMap).map(([name, count]) => ({
      name: name.replace("Ranna ", "R"),
      orders: count
    }))
  }, [filteredOrders])

  // Supplier volume
  const supplierVolume = useMemo(() => {
    const suppMap: Record<string, { name: string; completed: number; active: number; total: number }> = {}
    filteredOrders.forEach(o => {
      if (!suppMap[o.supplier]) {
        suppMap[o.supplier] = { name: o.supplier, completed: 0, active: 0, total: 0 }
      }
      suppMap[o.supplier].total++
      if (o.status === "Completed") suppMap[o.supplier].completed++
      else if (o.status === "Pending" || o.status === "Sent") suppMap[o.supplier].active++
    })
    return Object.values(suppMap).sort((a, b) => b.total - a.total)
  }, [filteredOrders])

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Order & Stock Report" 
          description="Consolidated supplier purchase history, active restocks, and store delivery volumes." 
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

      {!isSyncing && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `stock_orders` table does not exist. Running simulation.
            </p>
          </div>
        </div>
      )}

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Audited Orders</p>
            <p className="text-2xl font-bold mt-0.5">{totalOrders}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <Send className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Active (Awaiting)</p>
            <p className="text-2xl font-bold mt-0.5 text-blue-600 dark:text-blue-400">{activeOrders}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Completed Deliveries</p>
            <p className="text-2xl font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">{completedOrders}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-red-500/10 text-red-500 rounded-lg">
            <PackageOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Cancelled Runs</p>
            <p className="text-2xl font-bold mt-0.5 text-red-650 dark:text-red-400">{cancelledOrders}</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Store className="h-4 w-4 text-emerald-500" /> Total Purchase Orders Volume by Store Location
          </h3>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">Loading charts...</div>
            ) : storeOrderData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No orders data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storeOrderData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="orders" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Supplier Completion Metrics Table */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-indigo-500" /> Supplier Shipment Fulfillment Metrics
        </h3>
        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Supplier</th>
                  <th className="px-6 py-3 font-medium text-center">Fulfillment Rate</th>
                  <th className="px-6 py-3 font-medium text-center">Completed Shipments</th>
                  <th className="px-6 py-3 font-medium text-center">Active / Pending</th>
                  <th className="px-6 py-3 font-medium text-right">Total Orders Logged</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {supplierVolume.map(s => {
                  const rate = s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0
                  return (
                    <tr key={s.name} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground">{s.name}</td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="outline" className={`font-semibold ${
                          rate >= 80 ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20" :
                          rate >= 50 ? "bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-950/20" :
                          "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20"
                        }`}>
                          {rate}%
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-center font-medium text-slate-800 dark:text-slate-200">{s.completed} shipments</td>
                      <td className="px-6 py-4 text-center text-blue-600 dark:text-blue-400 font-medium">{s.active} active</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">{s.total} orders</td>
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
