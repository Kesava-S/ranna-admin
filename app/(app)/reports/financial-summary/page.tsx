"use client"

import { useState, useEffect, useMemo } from "react"
import { useFinanceEod, FinanceEodRecord } from "@/hooks/useFinanceEod"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts"
import {
  DollarSign, ArrowUpRight, ArrowDownRight, Wallet, ShoppingCart, Percent, Calendar, AlertTriangle,
} from "lucide-react"

export default function FinancialSummaryPage() {
  const { data: dbRecords, loading, fetchData } = useFinanceEod()
  const [branchFilter, setBranchFilter] = useState("all")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Mock data fallback if database is empty
  const mockEodRecords: FinanceEodRecord[] = useMemo(() => [
    {
      id: "1",
      branch: "Ranna 2 (Dalston)",
      report_date: new Date().toISOString().split('T')[0],
      ranna_cash: 250,
      ranna_card: 450,
      online_card: 300,
      online_cash: 50,
      just_eat_card: 150,
      just_eat_cash: 0,
      uber: 200,
      uber_ranna_deli: 50,
      deliveroo: 120,
      expense_amount: 45,
      other_loss: 0,
      total_sale: 1570,
      total_cash_in_bag: 300,
      total_cash_in_till: 250,
      created_at: new Date().toISOString()
    },
    {
      id: "2",
      branch: "Ranna 1 (BOW)",
      report_date: new Date().toISOString().split('T')[0],
      ranna_cash: 180,
      ranna_card: 380,
      online_card: 220,
      online_cash: 40,
      just_eat_card: 110,
      just_eat_cash: 0,
      uber: 150,
      uber_ranna_deli: 30,
      deliveroo: 90,
      expense_amount: 30,
      other_loss: 0,
      total_sale: 1200,
      total_cash_in_bag: 220,
      total_cash_in_till: 180,
      created_at: new Date().toISOString()
    },
    {
      id: "3",
      branch: "Ranna 5 (Southwoodford)",
      report_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      ranna_cash: 300,
      ranna_card: 550,
      online_card: 320,
      online_cash: 60,
      just_eat_card: 180,
      just_eat_cash: 0,
      uber: 250,
      uber_ranna_deli: 40,
      deliveroo: 160,
      expense_amount: 60,
      other_loss: 10,
      total_sale: 1860,
      total_cash_in_bag: 360,
      total_cash_in_till: 300,
      created_at: new Date().toISOString()
    },
    {
      id: "4",
      branch: "Ranna 3 (Old Kent)",
      report_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      ranna_cash: 210,
      ranna_card: 400,
      online_card: 250,
      online_cash: 30,
      just_eat_card: 130,
      just_eat_cash: 0,
      uber: 180,
      uber_ranna_deli: 20,
      deliveroo: 110,
      expense_amount: 35,
      other_loss: 0,
      total_sale: 1330,
      total_cash_in_bag: 240,
      total_cash_in_till: 210,
      created_at: new Date().toISOString()
    }
  ], [])

  const records = useMemo(() => {
    return dbRecords && dbRecords.length > 0 ? dbRecords : mockEodRecords
  }, [dbRecords, mockEodRecords])

  const filteredRecords = useMemo(() => {
    return records.filter(r => branchFilter === "all" || r.branch === branchFilter)
  }, [records, branchFilter])

  // Aggregated financials
  const totalRevenue = useMemo(() => filteredRecords.reduce((sum, r) => sum + Number(r.total_sale || 0), 0), [filteredRecords])
  const totalExpenses = useMemo(() => filteredRecords.reduce((sum, r) => sum + Number(r.expense_amount || 0), 0), [filteredRecords])
  const netRevenue = totalRevenue - totalExpenses

  // Sales channels aggregates for Pie Chart
  const salesChannelData = useMemo(() => {
    let cash = 0
    let card = 0
    let apps = 0
    
    filteredRecords.forEach(r => {
      cash += Number(r.ranna_cash || 0) + Number(r.online_cash || 0) + Number(r.just_eat_cash || 0)
      card += Number(r.ranna_card || 0) + Number(r.online_card || 0)
      apps += Number(r.just_eat_card || 0) + Number(r.uber || 0) + Number(r.uber_ranna_deli || 0) + Number(r.deliveroo || 0)
    })

    return [
      { name: "In-Store Cash", value: cash },
      { name: "In-Store Card", value: card },
      { name: "Delivery Platforms", value: apps }
    ].filter(item => item.value > 0)
  }, [filteredRecords])

  // Revenue by store bar chart
  const storeRevenueData = useMemo(() => {
    const storeMap: Record<string, number> = {}
    records.forEach(r => {
      storeMap[r.branch] = (storeMap[r.branch] || 0) + Number(r.total_sale || 0)
    })
    return Object.entries(storeMap).map(([name, value]) => ({
      name: name.replace("Ranna ", "R"),
      revenue: value
    }))
  }, [records])

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]
  const COLORS = ["#10b981", "#3b82f6", "#f59e0b"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Financial Summary" 
          description="Analyze sales distribution, channels performance, and EOD branch summaries." 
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

      {dbRecords.length === 0 && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `finance_eod_reports` table has no data or doesn't exist. Running simulation.
            </p>
          </div>
        </div>
      )}

      {/* Financial Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Gross Sales</p>
            <p className="text-2xl font-bold mt-0.5">£{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-red-500/10 text-red-500 rounded-lg">
            <ArrowDownRight className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total Cash Expenses</p>
            <p className="text-2xl font-bold mt-0.5 text-red-650 dark:text-red-400">£{totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <ArrowUpRight className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Net Revenue</p>
            <p className="text-2xl font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">£{netRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </Card>
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Wallet className="h-4 w-4 text-emerald-500" /> Revenue Distribution by Store
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={storeRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} formatter={(value) => `£${value}`} />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Percent className="h-4 w-4 text-indigo-500" /> Sales Channels Share
          </h3>
          <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-around">
            <div className="h-48 w-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesChannelData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {salesChannelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `£${Number(value).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 text-xs">
              {salesChannelData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="font-medium text-foreground">{entry.name}</span>
                  <span className="text-muted-foreground">(£{entry.value.toFixed(0)})</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* EOD Registry Table */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-indigo-500" /> Daily EOD Reports Log
        </h3>
        {loading ? (
          <TableSkeleton rows={4} columns={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">In-Store Cash</th>
                  <th className="px-6 py-3 font-medium text-right">In-Store Card</th>
                  <th className="px-6 py-3 font-medium text-right">Expenses</th>
                  <th className="px-6 py-3 font-medium text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRecords.map(r => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">{r.branch}</td>
                    <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                      {new Date(r.report_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-right">£{Number(r.ranna_cash || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">£{Number(r.ranna_card || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-red-600 dark:text-red-400">£{Number(r.expense_amount || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-900 dark:text-white">£{Number(r.total_sale || 0).toFixed(2)}</td>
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
