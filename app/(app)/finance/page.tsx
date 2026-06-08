"use client"

import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import { useFinanceDashboard } from "@/hooks/useFinanceDashboard"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import {
  DollarSign,
  TrendingUp,
  Plus,
  Trash2,
  Calendar,
  Filter,
  Receipt,
  Scale,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  UploadCloud,
  FileText,
  Eye,
  Store,
  RefreshCw,
  Search,
} from "lucide-react"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"

// ── Cohesive Chart Palette (Bottle Green & Champagne) ────────────────────────
const C = {
  green: "hsl(158,42%,20%)", // deep bottle green — primary
  greenMid: "hsl(158,35%,38%)", // mid green
  greenLight: "hsl(158,28%,58%)", // light sage green
  stone: "hsl(140,10%,68%)", // warm stone grey
  champagne: "hsl(42,38%,68%)", // antique champagne
  parchment: "hsl(43,22%,88%)", // parchment / muted fill
  gold: "hsl(42,45%,46%)", // darker champagne for accents
  red: "hsl(4,65%,44%)", // warm deep red
}

const PIE_COLORS = [
  C.green,
  C.greenMid,
  C.greenLight,
  C.champagne,
  C.stone,
  C.gold,
  "hsl(190, 30%, 45%)",
]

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

export default function FinanceDashboardPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const isAdmin = user?.role === "admin"
  const {
    eodReports,
    payouts,
    financialRecords,
    loading: dbLoading,
    refreshData,
    addPayout,
    deletePayout,
    addFinancialRecord,
    deleteFinancialRecord,
  } = useFinanceDashboard({ enabled: !authLoading && isAdmin })

  // ── Filters State ──────────────────────────────────────────────────────────
  const [selectedBranch, setSelectedBranch] = useState<string>("all")
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState<string>("")

  // ── Form/Dialog States ──────────────────────────────────────────────────────
  const [payoutDialogOpen, setPayoutDialogOpen] = useState(false)
  const [payoutForm, setPayoutForm] = useState({
    week_reference: "",
    platform: "Just Eat",
    amount: "",
    settlement_date: "",
    notes: "",
  })

  const [recordDialogOpen, setRecordDialogOpen] = useState(false)
  const [recordForm, setRecordForm] = useState({
    record_date: "",
    document_type: "Invoice",
    branch: "Business Wide",
    amount: "",
    file_name: "",
    notes: "",
  })

  const [activeViewEod, setActiveViewEod] = useState<any | null>(null)

  // ── Client-side Role-based Redirect ────────────────────────────────────────
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        toast.error("Please log in to access the Finance Dashboard.")
        router.replace("/login")
      } else if (user.role !== "admin") {
        toast.error("Access denied. Finance Dashboard is restricted to Admin only.")
        router.replace("/dashboard")
        const t = setTimeout(() => {
          window.location.href = "/dashboard"
        }, 500)
        return () => clearTimeout(t)
      }
    }
  }, [user, authLoading, router])

  // Get local date formatted as YYYY-MM-DD
  const getLocalDateString = () => {
    const d = new Date()
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const todayStr = useMemo(() => getLocalDateString(), [])

  // ── Date Helpers ────────────────────────────────────────────────────────────
  const isThisWeek = (dateStr: string) => {
    const d = new Date(dateStr)
    d.setHours(0, 0, 0, 0)
    const now = new Date()
    // Start of week (Monday)
    const day = now.getDay()
    const diff = now.getDate() - day + (day === 0 ? -6 : 1)
    const startOfWeek = new Date(now.setDate(diff))
    startOfWeek.setHours(0, 0, 0, 0)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    endOfWeek.setHours(23, 59, 59, 999)
    return d >= startOfWeek && d <= endOfWeek
  }

  const isThisMonth = (dateStr: string) => {
    const d = new Date(dateStr)
    const now = new Date()
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  }

  // ── Filtering Logic ─────────────────────────────────────────────────────────
  const filteredEods = useMemo(() => {
    return eodReports.filter((report) => {
      const matchesBranch =
        selectedBranch === "all" ||
        report.branch.toLowerCase().replace(/\s+/g, "") ===
          selectedBranch.toLowerCase().replace(/\s+/g, "")
      const matchesStart = !startDate || report.report_date >= startDate
      const matchesEnd = !endDate || report.report_date <= endDate
      const matchesSearch =
        !searchQuery ||
        report.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (report.submitted_by &&
          report.submitted_by.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchesBranch && matchesStart && matchesEnd && matchesSearch
    })
  }, [eodReports, selectedBranch, startDate, endDate, searchQuery])

  const filteredPayouts = useMemo(() => {
    return payouts.filter((payout) => {
      const matchesStart = !startDate || payout.settlement_date >= startDate
      const matchesEnd = !endDate || payout.settlement_date <= endDate
      const matchesSearch =
        !searchQuery ||
        payout.platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (payout.notes && payout.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchesStart && matchesEnd && matchesSearch
    })
  }, [payouts, startDate, endDate, searchQuery])

  const filteredRecords = useMemo(() => {
    return financialRecords.filter((record) => {
      const matchesBranch =
        selectedBranch === "all" ||
        !record.branch ||
        record.branch === "Business Wide" ||
        record.branch.toLowerCase().replace(/\s+/g, "") ===
          selectedBranch.toLowerCase().replace(/\s+/g, "")
      const matchesStart = !startDate || record.record_date >= startDate
      const matchesEnd = !endDate || record.record_date <= endDate
      const matchesSearch =
        !searchQuery ||
        record.document_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.notes && record.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchesBranch && matchesStart && matchesEnd && matchesSearch
    })
  }, [financialRecords, selectedBranch, startDate, endDate, searchQuery])

  // Unique branches extracted from data for filter dropdown options
  const uniqueBranches = useMemo(() => {
    const list = new Set<string>()
    eodReports.forEach((r) => {
      if (r.branch) list.add(r.branch)
    })
    return Array.from(list)
  }, [eodReports])

  // ── Metrics Calculations ─────────────────────────────────────────────────────
  const metrics = useMemo(() => {
    // Today's Sales
    const todayReports = eodReports.filter(
      (r) =>
        r.report_date === todayStr &&
        (selectedBranch === "all" ||
          r.branch.toLowerCase().replace(/\s+/g, "") ===
            selectedBranch.toLowerCase().replace(/\s+/g, ""))
    )
    const todaySales = todayReports.reduce((sum, r) => sum + r.total_sale, 0)
    const todayOrders = Math.round(todaySales / 18) // Dynamic calculation based on avg order size £18

    // This Week's Sales
    const weekSales = eodReports
      .filter(
        (r) =>
          isThisWeek(r.report_date) &&
          (selectedBranch === "all" ||
            r.branch.toLowerCase().replace(/\s+/g, "") ===
              selectedBranch.toLowerCase().replace(/\s+/g, ""))
      )
      .reduce((sum, r) => sum + r.total_sale, 0)

    // This Month's Sales
    const monthSales = eodReports
      .filter(
        (r) =>
          isThisMonth(r.report_date) &&
          (selectedBranch === "all" ||
            r.branch.toLowerCase().replace(/\s+/g, "") ===
              selectedBranch.toLowerCase().replace(/\s+/g, ""))
      )
      .reduce((sum, r) => sum + r.total_sale, 0)

    // Cash in Bags (Sum over filtered EOD logs)
    const cashInBags = filteredEods.reduce((sum, r) => sum + (r.total_cash_in_bag || 0), 0)

    return {
      todaySales,
      todayOrders,
      weekSales,
      monthSales,
      cashInBags,
    }
  }, [eodReports, filteredEods, selectedBranch, todayStr])

  // ── Platform Payout Aggregations ─────────────────────────────────────────────
  const payoutAggregates = useMemo(() => {
    let total = 0
    let justEat = 0
    let uberEats = 0
    let deliveroo = 0

    filteredPayouts.forEach((p) => {
      const amt = Number(p.amount) || 0
      total += amt
      if (p.platform.toLowerCase() === "just eat") justEat += amt
      if (p.platform.toLowerCase() === "uber" || p.platform.toLowerCase() === "uber eats")
        uberEats += amt
      if (p.platform.toLowerCase() === "deliveroo") deliveroo += amt
    })

    return { total, justEat, uberEats, deliveroo }
  }, [filteredPayouts])

  // ── Recharts Trend Aggregation ───────────────────────────────────────────────
  const chartSalesTrend = useMemo(() => {
    const dailyMap: Record<string, number> = {}
    filteredEods.forEach((r) => {
      dailyMap[r.report_date] = (dailyMap[r.report_date] || 0) + r.total_sale
    })

    const sortedDates = Object.keys(dailyMap).sort()
    // Take last 15 days of activity
    const sliceDates = sortedDates.slice(-15)

    return sliceDates.map((date) => ({
      date: formatDate(date),
      Sales: dailyMap[date],
    }))
  }, [filteredEods])

  const chartStoreComparison = useMemo(() => {
    const storeMap: Record<string, number> = {}
    filteredEods.forEach((r) => {
      storeMap[r.branch] = (storeMap[r.branch] || 0) + r.total_sale
    })

    return Object.keys(storeMap).map((store) => ({
      name: store.replace("Ranna ", ""),
      Sales: storeMap[store],
    }))
  }, [filteredEods])

  const chartPaymentChannels = useMemo(() => {
    let rannaCash = 0
    let rannaCard = 0
    let onlineCash = 0
    let onlineCard = 0
    let justEat = 0
    let uber = 0
    let deliveroo = 0

    filteredEods.forEach((r) => {
      rannaCash += r.ranna_cash || 0
      rannaCard += r.ranna_card || 0
      onlineCash += r.online_cash || 0
      onlineCard += r.online_card || 0
      justEat += (r.just_eat_card || 0) + (r.just_eat_cash || 0)
      uber += (r.uber || 0) + (r.uber_ranna_deli || 0)
      deliveroo += r.deliveroo || 0
    })

    return [
      { name: "Direct Cash", value: rannaCash, color: C.green },
      { name: "Direct Card", value: rannaCard, color: C.greenMid },
      { name: "Online Cash", value: onlineCash, color: C.greenLight },
      { name: "Online Card", value: onlineCard, color: C.champagne },
      { name: "Just Eat", value: justEat, color: C.stone },
      { name: "Uber Eats", value: uber, color: C.gold },
      { name: "Deliveroo", value: deliveroo, color: "hsl(180, 40%, 45%)" },
    ].filter((c) => c.value > 0)
  }, [filteredEods])

  // ── VAT Table Calculations ──────────────────────────────────────────────────
  const vatBreakdowns = useMemo(() => {
    const branchMap: Record<
      string,
      { gross: number; vat20Net: number; vat20Amount: number; vat14Net: number; vat14Amount: number }
    > = {}

    filteredEods.forEach((r) => {
      if (!branchMap[r.branch]) {
        branchMap[r.branch] = { gross: 0, vat20Net: 0, vat20Amount: 0, vat14Net: 0, vat14Amount: 0 }
      }
      const item = branchMap[r.branch]
      item.gross += r.total_sale
      // Standard VAT 20% Net Sales = Gross / 1.2
      const net20 = r.total_sale / 1.2
      item.vat20Net += net20
      item.vat20Amount += r.total_sale - net20

      // Flat rate 14% Net Sales = Gross * 0.86. VAT = Gross * 0.14
      const net14 = r.total_sale * 0.86
      item.vat14Net += net14
      item.vat14Amount += r.total_sale * 0.14
    })

    return Object.keys(branchMap).map((branch) => ({
      branch,
      ...branchMap[branch],
    }))
  }, [filteredEods])

  const vatGrandTotals = useMemo(() => {
    return vatBreakdowns.reduce(
      (acc, curr) => {
        acc.gross += curr.gross
        acc.vat20Net += curr.vat20Net
        acc.vat20Amount += curr.vat20Amount
        acc.vat14Net += curr.vat14Net
        acc.vat14Amount += curr.vat14Amount
        return acc
      },
      { gross: 0, vat20Net: 0, vat20Amount: 0, vat14Net: 0, vat14Amount: 0 }
    )
  }, [vatBreakdowns])

  // ── Expenses tracker aggregations ──────────────────────────────────────────
  const expensesList = useMemo(() => {
    const items: Array<{
      id: string
      date: string
      branch: string
      type: "Expense" | "Loss"
      amount: number
      reason: string
      submitted_by: string
    }> = []

    filteredEods.forEach((r) => {
      if (r.expense_amount > 0) {
        items.push({
          id: `${r.id}-exp`,
          date: r.report_date,
          branch: r.branch,
          type: "Expense",
          amount: r.expense_amount,
          reason: r.expense_reason || "Unspecified staff expense",
          submitted_by: r.submitted_by || "Staff",
        })
      }
      if (r.other_loss > 0) {
        items.push({
          id: `${r.id}-loss`,
          date: r.report_date,
          branch: r.branch,
          type: "Loss",
          amount: r.other_loss,
          reason: r.other_info || "Unspecified till shortage / other loss",
          submitted_by: r.submitted_by || "Staff",
        })
      }
    })

    return items.sort((a, b) => b.date.localeCompare(a.date))
  }, [filteredEods])

  const expensesTotals = useMemo(() => {
    let expenses = 0
    let losses = 0
    expensesList.forEach((item) => {
      if (item.type === "Expense") expenses += item.amount
      else losses += item.amount
    })
    return { expenses, losses, total: expenses + losses }
  }, [expensesList])

  // ── Form Submissions ────────────────────────────────────────────────────────
  const handleAddPayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (
      !payoutForm.week_reference ||
      !payoutForm.amount ||
      !payoutForm.settlement_date ||
      !payoutForm.platform
    ) {
      toast.error("Please fill in all required fields.")
      return
    }

    try {
      await addPayout({
        week_reference: payoutForm.week_reference,
        platform: payoutForm.platform,
        amount: parseFloat(payoutForm.amount),
        settlement_date: payoutForm.settlement_date,
        notes: payoutForm.notes,
      })
      toast.success("Platform payout log successfully saved!")
      setPayoutForm({
        week_reference: "",
        platform: "Just Eat",
        amount: "",
        settlement_date: "",
        notes: "",
      })
      setPayoutDialogOpen(false)
    } catch (err: any) {
      toast.error(err.message || "Failed to log platform payout.")
    }
  }

  const handleAddRecordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (
      !recordForm.record_date ||
      !recordForm.document_type ||
      !recordForm.amount ||
      !recordForm.file_name
    ) {
      toast.error("Please fill in all required fields.")
      return
    }

    try {
      // Simulate dummy size
      const randomSize = `${(Math.random() * 2 + 0.1).toFixed(1)} MB`
      await addFinancialRecord({
        record_date: recordForm.record_date,
        document_type: recordForm.document_type,
        branch: recordForm.branch === "Business Wide" ? undefined : recordForm.branch,
        amount: parseFloat(recordForm.amount),
        file_name: recordForm.file_name,
        file_size: randomSize,
        notes: recordForm.notes,
      })
      toast.success("Financial record logged successfully.")
      setRecordForm({
        record_date: "",
        document_type: "Invoice",
        branch: "Business Wide",
        amount: "",
        file_name: "",
        notes: "",
      })
      setRecordDialogOpen(false)
    } catch (err: any) {
      toast.error(err.message || "Failed to save financial record metadata.")
    }
  }

  const handleDeletePayout = async (id: string) => {
    if (!confirm("Are you sure you want to delete this payout log?")) return
    try {
      await deletePayout(id)
      toast.success("Platform payout deleted.")
    } catch (err) {
      toast.error("Failed to delete payout.")
    }
  }

  const handleDeleteRecord = async (id: string) => {
    if (!confirm("Are you sure you want to delete this record log?")) return
    try {
      await deleteFinancialRecord(id)
      toast.success("Financial record deleted.")
    } catch (err) {
      toast.error("Failed to delete financial record.")
    }
  }

  const resetFilters = () => {
    setSelectedBranch("all")
    setStartDate("")
    setEndDate("")
    setSearchQuery("")
  }

  // Prevent rendering before verification completed
  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground font-medium">Verifying authorization...</p>
        <div id="auth-debug-trace" className="text-[10px] text-muted-foreground font-mono bg-muted p-2 rounded border">
          Debug - Loading: {authLoading ? "true" : "false"} | User: {user ? user.email : "null"} | Role: {user ? user.role : "none"}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Finance Dashboard"
          description="Consolidated overview of restaurant sales, VAT calculations, platform audits, cash recon, and financial documentation."
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            refreshData()
            toast.success("Finance data refreshed!")
          }}
          disabled={dbLoading}
          className="shrink-0 flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${dbLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* ── Global Filter Bar ────────────────────────────────────────────────── */}
      <Card className="bg-card border border-border/80 shadow-sm transition-all duration-200">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1 flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-64 space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">Branch</Label>
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {uniqueBranches.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-48 space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">From Date</Label>
              <div className="relative">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 px-3 text-xs"
                />
              </div>
            </div>

            <div className="w-full sm:w-48 space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">To Date</Label>
              <div className="relative">
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 px-3 text-xs"
                />
              </div>
            </div>

            <div className="flex-1 space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">Search</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground/60" />
                <Input
                  type="text"
                  placeholder="Search store, submitter, platforms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex items-end h-full pt-6 md:pt-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={resetFilters}
              className="w-full md:w-auto h-9 text-xs flex items-center gap-1.5"
            >
              <Filter className="h-3.5 w-3.5" />
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Finance Workspace Tabs ───────────────────────────────────────────── */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 h-auto p-1 bg-muted rounded-xl border">
          <TabsTrigger value="overview" className="py-2 text-xs font-medium">
            Overview
          </TabsTrigger>
          <TabsTrigger value="revenue" className="py-2 text-xs font-medium">
            Revenue
          </TabsTrigger>
          <TabsTrigger value="vat" className="py-2 text-xs font-medium">
            VAT Audit
          </TabsTrigger>
          <TabsTrigger value="reconciliation" className="py-2 text-xs font-medium">
            Till Recon
          </TabsTrigger>
          <TabsTrigger value="expenses" className="py-2 text-xs font-medium">
            Expenses
          </TabsTrigger>
          <TabsTrigger value="payouts" className="py-2 text-xs font-medium">
            Payouts
          </TabsTrigger>
          <TabsTrigger value="records" className="py-2 text-xs font-medium">
            Documents
          </TabsTrigger>
        </TabsList>

        {/* ── 1. Overview Tab ────────────────────────────────────────────────── */}
        <TabsContent value="overview" className="mt-4 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.6875rem] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                      Today's Sales
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-primary">
                      £{metrics.todaySales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-primary/10 text-primary rounded-xl p-2.5">
                    <ArrowUpRight className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-100 text-[10px]">
                    Live
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">Updated from EOD logs</span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.6875rem] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                      Orders Today
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-primary">
                      {metrics.todayOrders}
                    </p>
                  </div>
                  <div className="bg-emerald-500/10 text-emerald-800 rounded-xl p-2.5">
                    <Sparkles className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Est. from £18 average value
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.6875rem] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                      Sales This Week
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-primary">
                      £{metrics.weekSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-secondary/20 text-secondary-foreground rounded-xl p-2.5">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Current week (Mon–Sun)
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.6875rem] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                      Sales This Month
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-primary">
                      £{metrics.monthSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-amber-500/10 text-amber-800 rounded-xl p-2.5">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Current calendar month
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200 col-span-2 lg:col-span-1">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.6875rem] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                      Cash in Bags
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-primary">
                      £{metrics.cashInBags.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-amber-50 text-amber-700 rounded-xl p-2.5">
                    <Receipt className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Filtered logs total bagged cash
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Daily Revenue Trend
                </CardTitle>
                <CardDescription className="text-xs">
                  Filtered aggregates of store-reported EOD total sales.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {chartSalesTrend.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                      No sales data matches the filters
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartSalesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={C.green} stopOpacity={0.15} />
                            <stop offset="95%" stopColor={C.green} stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(140,10%,90%)" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 10, fill: "hsl(160,8%,40%)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fill: "hsl(160,8%,40%)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip {...TooltipStyle} />
                        <Area
                          type="monotone"
                          dataKey="Sales"
                          stroke={C.green}
                          strokeWidth={2}
                          fill="url(#salesGrad)"
                          dot={{ fill: C.green, r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-primary" />
                  Payment Channels Split
                </CardTitle>
                <CardDescription className="text-xs">
                  Breakdown by ordering and card channels.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px]">
                  {chartPaymentChannels.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                      No sales records found
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartPaymentChannels}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {chartPaymentChannels.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          {...TooltipStyle}
                          formatter={(value) => [`£${Number(value).toFixed(2)}`, "Gross"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="mt-2 space-y-1.5">
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-medium text-muted-foreground">
                    {chartPaymentChannels.map((ch, idx) => (
                      <div key={ch.name} className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: ch.color }}
                        />
                        <span className="truncate">
                          {ch.name}: £{ch.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Store className="h-4 w-4 text-primary" />
                  Sales by Store Branch
                </CardTitle>
                <CardDescription className="text-xs">
                  Total revenue recorded per branch location.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  {chartStoreComparison.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                      No sales records
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartStoreComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={16}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(140,10%,90%)" vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 9, fill: "hsl(160,8%,40%)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 9, fill: "hsl(160,8%,40%)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip {...TooltipStyle} formatter={(v) => [`£${v}`, "Revenue"]} />
                        <Bar dataKey="Sales" fill={C.green} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Quick Branch Standings</CardTitle>
                <CardDescription className="text-xs">
                  Performance snapshot for active locations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table className="text-xs">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Branch</TableHead>
                        <TableHead className="text-right">Total Gross Sales</TableHead>
                        <TableHead className="text-right">Cash Bagged</TableHead>
                        <TableHead className="text-right">Till Float status</TableHead>
                        <TableHead className="text-right">Variance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {uniqueBranches.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                            No branches reported yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        uniqueBranches.map((branch) => {
                          const reports = filteredEods.filter((r) => r.branch === branch)
                          const gross = reports.reduce((sum, r) => sum + r.total_sale, 0)
                          const cash = reports.reduce((sum, r) => sum + r.total_cash_in_bag, 0)

                          // Simple expected vs actual variance check
                          const totalExpectedCash = reports.reduce((sum, r) => {
                            const cashSales = r.ranna_cash + r.online_cash + r.just_eat_cash
                            return sum + (130 + cashSales - r.expense_amount - r.other_loss)
                          }, 0)
                          const totalActualCash = reports.reduce(
                            (sum, r) => sum + (r.total_cash_in_till + r.total_cash_in_bag),
                            0
                          )
                          const variance = totalActualCash - totalExpectedCash

                          return (
                            <TableRow key={branch} className="hover:bg-muted/30">
                              <TableCell className="font-semibold text-primary">{branch}</TableCell>
                              <TableCell className="text-right font-medium">
                                £{gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </TableCell>
                              <TableCell className="text-right">
                                £{cash.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                £130 (Standard)
                              </TableCell>
                              <TableCell
                                className={`text-right font-bold ${
                                  variance === 0
                                    ? "text-emerald-600"
                                    : variance < 0
                                    ? "text-rose-600"
                                    : "text-amber-600"
                                }`}
                              >
                                {variance === 0
                                  ? "Balanced"
                                  : `${variance < 0 ? "-" : "+"}£${Math.abs(variance).toFixed(2)}`}
                              </TableCell>
                            </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── 2. Revenue Breakdown Tab ────────────────────────────────────────── */}
        <TabsContent value="revenue" className="mt-4">
          <Card>
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base font-semibold">End of Day (EOD) Logs Audit</CardTitle>
                <CardDescription className="text-xs">
                  Full list of daily EOD reports submitted by store managers.
                </CardDescription>
              </div>
              <Badge variant="secondary" className="w-fit">
                {filteredEods.length} logs found
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Ranna Cash</TableHead>
                      <TableHead className="text-right">Ranna Card</TableHead>
                      <TableHead className="text-right">Online Cash</TableHead>
                      <TableHead className="text-right">Online Card</TableHead>
                      <TableHead className="text-right">Just Eat (C/D)</TableHead>
                      <TableHead className="text-right">Uber (C/D)</TableHead>
                      <TableHead className="text-right">Deliveroo</TableHead>
                      <TableHead className="text-right">Expense</TableHead>
                      <TableHead className="text-right">Loss</TableHead>
                      <TableHead className="text-right font-semibold text-primary">Total Sale</TableHead>
                      <TableHead className="text-right">Bagged Cash</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEods.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={14} className="text-center text-muted-foreground py-12">
                          No daily reports matches the current filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEods.map((r) => {
                        const jeTotal = r.just_eat_card + r.just_eat_cash
                        const uberTotal = r.uber + r.uber_ranna_deli
                        return (
                          <TableRow key={r.id} className="hover:bg-muted/20">
                            <TableCell className="font-semibold whitespace-nowrap">
                              {formatDate(r.report_date)}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">{r.branch}</TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{r.ranna_cash.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{r.ranna_card.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{r.online_cash.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{r.online_card.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground whitespace-nowrap">
                              £{jeTotal.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground whitespace-nowrap">
                              £{uberTotal.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{r.deliveroo.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-rose-700">
                              £{r.expense_amount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-rose-700">
                              £{r.other_loss.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-bold text-primary">
                              £{r.total_sale.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-emerald-800">
                              £{r.total_cash_in_bag.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-primary hover:bg-primary/10"
                                onClick={() => setActiveViewEod(r)}
                                title="View details"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 3. VAT Summary Tab ──────────────────────────────────────────────── */}
        <TabsContent value="vat" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">VAT Calculation & Audit</CardTitle>
              <CardDescription className="text-xs">
                Comparison of Gross Sales with calculated Net Sales and VAT yields under Standard (20%) and Flat-Rate (14%) schemes.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="text-xs">
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead>Store Branch</TableHead>
                    <TableHead className="text-right font-bold">Gross Sales (Incl. VAT)</TableHead>
                    <TableHead className="text-right text-emerald-800">Net Sales (20% Scheme)</TableHead>
                    <TableHead className="text-right text-emerald-950 font-medium">VAT Due (20% Scheme)</TableHead>
                    <TableHead className="text-right text-amber-800 border-l">Net Sales (14% Flat-Rate)</TableHead>
                    <TableHead className="text-right text-amber-950 font-medium">VAT Due (14% Flat-Rate)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vatBreakdowns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                        No financial logs available for VAT computation.
                      </TableCell>
                    </TableRow>
                  ) : (
                    vatBreakdowns.map((v) => (
                      <TableRow key={v.branch} className="hover:bg-muted/20">
                        <TableCell className="font-semibold">{v.branch}</TableCell>
                        <TableCell className="text-right font-bold text-slate-900">
                          £{v.gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right text-emerald-700">
                          £{v.vat20Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right font-medium text-emerald-900">
                          £{v.vat20Amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right text-amber-700 border-l">
                          £{v.vat14Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right font-medium text-amber-900">
                          £{v.vat14Amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}

                  {vatBreakdowns.length > 0 && (
                    <TableRow className="bg-primary/5 hover:bg-primary/10 font-bold border-t-2">
                      <TableCell className="text-primary font-semibold text-sm">Grand Total</TableCell>
                      <TableCell className="text-right text-primary text-sm">
                        £{vatGrandTotals.gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-right text-emerald-800">
                        £{vatGrandTotals.vat20Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-right text-emerald-950">
                        £{vatGrandTotals.vat20Amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-right text-amber-800 border-l">
                        £{vatGrandTotals.vat14Net.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-right text-amber-950">
                        £{vatGrandTotals.vat14Amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border border-primary/20">
            <CardContent className="p-4 flex items-start gap-3 text-xs text-primary">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">VAT Scheme Audit Notice</p>
                <p className="text-muted-foreground leading-relaxed">
                  VAT computations shown above are pre-aggregations calculated by separating gross sales.
                  The 20% Standard scheme calculations divide gross receipts by 1.20 to obtain net sales,
                  leaving 1/6th as the VAT output. The 14% Flat-Rate scheme multiplies total gross turnover
                  by 0.14 to calculate the VAT liability directly, leaving 86% as the net yield.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 4. Till Reconciliation Tab ──────────────────────────────────────── */}
        <TabsContent value="reconciliation" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Till Cash Reconciliation Audit</CardTitle>
              <CardDescription className="text-xs">
                Audits ending physical cash (bagged + drawer float) against expected cash (float float (£130) + cash sales - expenses - losses).
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Cash Sales</TableHead>
                      <TableHead className="text-right text-rose-700">Paid Out Expenses</TableHead>
                      <TableHead className="text-right text-rose-700">Other Losses</TableHead>
                      <TableHead className="text-right font-medium">Expected Cash</TableHead>
                      <TableHead className="text-right">Actual Counted Cash</TableHead>
                      <TableHead className="text-right">Bagged</TableHead>
                      <TableHead className="text-right">Till Float remaining</TableHead>
                      <TableHead className="text-right font-semibold">Cash Variance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEods.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center text-muted-foreground py-12">
                          No EOD reports logged to reconcile.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEods.map((r) => {
                        const cashSales = r.ranna_cash + r.online_cash + r.just_eat_cash
                        const expected = 130 + cashSales - r.expense_amount - r.other_loss
                        const actual = r.total_cash_in_till + r.total_cash_in_bag
                        const variance = actual - expected
                        const floatVariance = r.total_cash_in_till - 130

                        return (
                          <TableRow key={r.id} className="hover:bg-muted/20">
                            <TableCell className="font-semibold whitespace-nowrap">
                              {formatDate(r.report_date)}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">{r.branch}</TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{cashSales.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-rose-600">
                              £{r.expense_amount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-rose-600">
                              £{r.other_loss.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-medium text-slate-800">
                              £{expected.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-slate-800">
                              £{actual.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-emerald-800">
                              £{r.total_cash_in_bag.toFixed(2)}
                            </TableCell>
                            <TableCell
                              className={`text-right font-medium ${
                                floatVariance === 0
                                  ? "text-emerald-700"
                                  : floatVariance < 0
                                  ? "text-rose-700"
                                  : "text-amber-700"
                              }`}
                            >
                              £{r.total_cash_in_till.toFixed(2)}
                              {floatVariance !== 0 && (
                                <span className="block text-[9px] text-muted-foreground">
                                  ({floatVariance < 0 ? "" : "+"}£{floatVariance.toFixed(2)} float diff)
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              {variance === 0 ? (
                                <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
                                  Perfect Tally
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className={
                                    variance < 0
                                      ? "text-rose-700 bg-rose-50 border-rose-200"
                                      : "text-amber-700 bg-amber-50 border-amber-200"
                                  }
                                >
                                  {variance < 0 ? "Short: -" : "Surplus: +"}£{Math.abs(variance).toFixed(2)}
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 5. Expense Tracker Tab ──────────────────────────────────────────── */}
        <TabsContent value="expenses" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Total Cash Outflow (Expenses)
                </p>
                <p className="text-xl font-bold text-rose-700">
                  £{expensesTotals.expenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Total Till Shortages & Losses
                </p>
                <p className="text-xl font-bold text-rose-700">
                  £{expensesTotals.losses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-rose-50/50 border border-rose-100">
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Combined Deductions
                </p>
                <p className="text-xl font-bold text-rose-800">
                  £{expensesTotals.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Expense Log</CardTitle>
              <CardDescription className="text-xs">
                Audited list of cash payments and branch losses declared on EOD forms.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="text-xs">
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Deducted Amount</TableHead>
                    <TableHead>Reason / Notes</TableHead>
                    <TableHead>Logged By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expensesList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                        No expenses or losses logged in this date range.
                      </TableCell>
                    </TableRow>
                  ) : (
                    expensesList.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/20">
                        <TableCell className="font-semibold">{formatDate(item.date)}</TableCell>
                        <TableCell>{item.branch}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={item.type === "Loss" ? "text-amber-800 bg-amber-50" : "text-rose-800 bg-rose-50"}>
                            {item.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-rose-700">
                          £{item.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="max-w-xs truncate" title={item.reason}>
                          {item.reason}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{item.submitted_by}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 6. Platform Payouts Tab ─────────────────────────────────────────── */}
        <TabsContent value="payouts" className="mt-4 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold">Third-Party Settlement Audit</h3>
              <p className="text-xs text-muted-foreground">
                Compare weekly platform payouts received in bank statements against EOD delivery logs.
              </p>
            </div>

            <Dialog open={payoutDialogOpen} onOpenChange={setPayoutDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="w-fit">
                  <Plus className="h-4 w-4 mr-1.5" />
                  Log Payout
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <form onSubmit={handleAddPayoutSubmit} className="space-y-4">
                  <DialogHeader>
                    <DialogTitle>Log Platform Payout</DialogTitle>
                    <DialogDescription className="text-xs">
                      Manually document a platform payout settlement from your bank statement.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="payout_week" className="text-xs font-semibold">
                          Week Reference
                        </Label>
                        <Input
                          id="payout_week"
                          placeholder="e.g. 2026-W23"
                          value={payoutForm.week_reference}
                          onChange={(e) =>
                            setPayoutForm((prev) => ({ ...prev, week_reference: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="payout_platform" className="text-xs font-semibold">
                          Platform
                        </Label>
                        <Select
                          value={payoutForm.platform}
                          onValueChange={(val) =>
                            setPayoutForm((prev) => ({ ...prev, platform: val }))
                          }
                        >
                          <SelectTrigger id="payout_platform" className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Just Eat">Just Eat</SelectItem>
                            <SelectItem value="Uber">Uber Eats</SelectItem>
                            <SelectItem value="Deliveroo">Deliveroo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="payout_amount" className="text-xs font-semibold">
                          Settlement Amount
                        </Label>
                        <Input
                          id="payout_amount"
                          type="number"
                          step="0.01"
                          placeholder="£0.00"
                          value={payoutForm.amount}
                          onChange={(e) =>
                            setPayoutForm((prev) => ({ ...prev, amount: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="payout_date" className="text-xs font-semibold">
                          Settlement Date
                        </Label>
                        <Input
                          id="payout_date"
                          type="date"
                          value={payoutForm.settlement_date}
                          onChange={(e) =>
                            setPayoutForm((prev) => ({ ...prev, settlement_date: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="payout_notes" className="text-xs font-semibold">
                        Notes
                      </Label>
                      <Textarea
                        id="payout_notes"
                        placeholder="Add transaction references or details..."
                        value={payoutForm.notes}
                        onChange={(e) =>
                          setPayoutForm((prev) => ({ ...prev, notes: e.target.value }))
                        }
                        rows={2}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPayoutDialogOpen(false)}
                      size="sm"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" size="sm">
                      Log Settlement
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Total Settlements
                </p>
                <p className="text-xl font-bold text-primary">
                  £{payoutAggregates.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 text-[#fc5a14]">
                  Just Eat Settlements
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{payoutAggregates.justEat.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 text-emerald-800">
                  Uber Eats Settlements
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{payoutAggregates.uberEats.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 text-cyan-800">
                  Deliveroo Settlements
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{payoutAggregates.deliveroo.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Settlement Logs</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="text-xs">
                <TableHeader>
                  <TableRow>
                    <TableHead>Settlement Date</TableHead>
                    <TableHead>Week Ref</TableHead>
                    <TableHead>Platform</TableHead>
                    <TableHead className="text-right font-medium">Settled Amount</TableHead>
                    <TableHead>Transaction Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayouts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                        No settlements logged in this range.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPayouts.map((p) => (
                      <TableRow key={p.id} className="hover:bg-muted/20">
                        <TableCell className="font-semibold">
                          {formatDate(p.settlement_date)}
                        </TableCell>
                        <TableCell>{p.week_reference}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-semibold">
                            {p.platform}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary">
                          £{p.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{p.notes || "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-rose-600 hover:bg-rose-50"
                            onClick={() => handleDeletePayout(p.id)}
                            title="Delete settlement"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 7. Financial Records Tab ────────────────────────────────────────── */}
        <TabsContent value="records" className="mt-4 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold">Financial Document Log</h3>
              <p className="text-xs text-muted-foreground">
                Admin-only metadata repository for storing accounting audit traces (Invoices, VAT records, Bank statements).
              </p>
            </div>

            <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="w-fit">
                  <UploadCloud className="h-4 w-4 mr-1.5" />
                  Log Document
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <form onSubmit={handleAddRecordSubmit} className="space-y-4">
                  <DialogHeader>
                    <DialogTitle>Log Financial Document</DialogTitle>
                    <DialogDescription className="text-xs">
                      Record audit references for physical business records.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="rec_date" className="text-xs font-semibold">
                          Record Date
                        </Label>
                        <Input
                          id="rec_date"
                          type="date"
                          value={recordForm.record_date}
                          onChange={(e) =>
                            setRecordForm((prev) => ({ ...prev, record_date: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="rec_type" className="text-xs font-semibold">
                          Document Type
                        </Label>
                        <Select
                          value={recordForm.document_type}
                          onValueChange={(val) =>
                            setRecordForm((prev) => ({ ...prev, document_type: val }))
                          }
                        >
                          <SelectTrigger id="rec_type" className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Invoice">Invoice</SelectItem>
                            <SelectItem value="Statement">Statement</SelectItem>
                            <SelectItem value="VAT Record">VAT Record</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="rec_branch" className="text-xs font-semibold">
                          Branch / Scope
                        </Label>
                        <Select
                          value={recordForm.branch}
                          onValueChange={(val) =>
                            setRecordForm((prev) => ({ ...prev, branch: val }))
                          }
                        >
                          <SelectTrigger id="rec_branch" className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Business Wide">Business Wide</SelectItem>
                            {uniqueBranches.map((b) => (
                              <SelectItem key={b} value={b}>
                                {b}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="rec_amount" className="text-xs font-semibold">
                          Statement / Invoice Total
                        </Label>
                        <Input
                          id="rec_amount"
                          type="number"
                          step="0.01"
                          placeholder="£0.00"
                          value={recordForm.amount}
                          onChange={(e) =>
                            setRecordForm((prev) => ({ ...prev, amount: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="rec_file" className="text-xs font-semibold">
                        Simulated File Name
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="rec_file"
                          placeholder="e.g. Q2-vat-return.pdf"
                          value={recordForm.file_name}
                          onChange={(e) =>
                            setRecordForm((prev) => ({ ...prev, file_name: e.target.value }))
                          }
                          required
                          className="h-9 text-xs flex-1"
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => {
                            const ext =
                              recordForm.document_type === "Invoice"
                                ? "pdf"
                                : recordForm.document_type === "Statement"
                                ? "xlsx"
                                : "csv"
                            const cleanType = recordForm.document_type
                              .toLowerCase()
                              .replace(/\s+/g, "-")
                            const dateStr = recordForm.record_date || todayStr
                            setRecordForm((prev) => ({
                              ...prev,
                              file_name: `ranna-${cleanType}-${dateStr}.${ext}`,
                            }))
                            toast.success("File name generated!")
                          }}
                          className="h-9 text-xs whitespace-nowrap px-3"
                        >
                          Auto Name
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="rec_notes" className="text-xs font-semibold">
                        Notes / Audit Trace
                      </Label>
                      <Textarea
                        id="rec_notes"
                        placeholder="Add accountant notes or audit tracking info..."
                        value={recordForm.notes}
                        onChange={(e) =>
                          setRecordForm((prev) => ({ ...prev, notes: e.target.value }))
                        }
                        rows={2}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRecordDialogOpen(false)}
                      size="sm"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" size="sm">
                      Save Record Metadata
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Financial Records Vault</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="text-xs">
                <TableHeader>
                  <TableRow>
                    <TableHead>Record Date</TableHead>
                    <TableHead>Document Type</TableHead>
                    <TableHead>Branch / Location</TableHead>
                    <TableHead className="text-right">Transaction Total</TableHead>
                    <TableHead>Simulated Document File</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                        No financial records logged.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecords.map((rec) => (
                      <TableRow key={rec.id} className="hover:bg-muted/20">
                        <TableCell className="font-semibold">{formatDate(rec.record_date)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-primary border-primary/30">
                            {rec.document_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium text-slate-800">
                          {rec.branch || "Business Wide"}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary">
                          £{rec.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border max-w-[180px] truncate">
                            <FileText className="h-3 w-3 shrink-0" />
                            <span className="truncate" title={rec.file_name}>
                              {rec.file_name}
                            </span>
                            {rec.file_size && (
                              <span className="text-[9px] text-muted-foreground/60 shrink-0">
                                ({rec.file_size})
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate" title={rec.notes}>
                          {rec.notes || "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-rose-600 hover:bg-rose-50"
                            onClick={() => handleDeleteRecord(rec.id)}
                            title="Delete record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── View EOD Dialog Modal (Single Record View) ────────────────────── */}
      <Dialog open={!!activeViewEod} onOpenChange={(open) => !open && setActiveViewEod(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {activeViewEod && (
            <div className="space-y-4">
              <DialogHeader>
                <div className="flex items-center justify-between border-b pb-2">
                  <div>
                    <DialogTitle className="text-lg font-bold text-primary">
                      EOD Report Details
                    </DialogTitle>
                    <DialogDescription className="text-xs mt-0.5">
                      Submitted for {activeViewEod.branch} on {formatDate(activeViewEod.report_date)}
                    </DialogDescription>
                  </div>
                  <Badge variant="secondary" className="capitalize text-xs">
                    By {activeViewEod.submitted_by || "Unknown"}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Inside Revenue Columns */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1">
                    Revenue Breakdown
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Ranna Cash (Direct):</span>
                      <span className="font-semibold">£{activeViewEod.ranna_cash.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Ranna Card (Direct):</span>
                      <span className="font-semibold">£{activeViewEod.ranna_card.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Online Web Cash:</span>
                      <span className="font-semibold">£{activeViewEod.online_cash.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Online Web Card:</span>
                      <span className="font-semibold">£{activeViewEod.online_card.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Just Eat Cash:</span>
                      <span className="font-semibold">£{activeViewEod.just_eat_cash.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Just Eat Card:</span>
                      <span className="font-semibold">£{activeViewEod.just_eat_card.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Uber Eats (Direct Delivery):</span>
                      <span className="font-semibold">£{activeViewEod.uber.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Uber Eats (Ranna Driver):</span>
                      <span className="font-semibold">£{activeViewEod.uber_ranna_deli.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Deliveroo:</span>
                      <span className="font-semibold">£{activeViewEod.deliveroo.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Till & Cash Count Audit */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Till Reconciliation & Float
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Physical Cash in Till:</span>
                        <span className="font-semibold">£{activeViewEod.total_cash_in_till.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Physical Cash in Bag:</span>
                        <span className="font-bold text-emerald-800">£{activeViewEod.total_cash_in_bag.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Paid-Out Cash Expenses:</span>
                        <span className="font-semibold text-rose-700">£{activeViewEod.expense_amount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Other Cash Loss/Shortage:</span>
                        <span className="font-semibold text-rose-700">£{activeViewEod.other_loss.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Report Info
                    </h4>
                    <div className="space-y-2 text-xs">
                      {activeViewEod.expense_reason && (
                        <div>
                          <span className="text-muted-foreground block">Expense Reason:</span>
                          <span className="italic block mt-0.5 bg-muted p-2 rounded text-[11px]">
                            {activeViewEod.expense_reason}
                          </span>
                        </div>
                      )}
                      {activeViewEod.other_info && (
                        <div>
                          <span className="text-muted-foreground block">General Comments:</span>
                          <span className="block mt-0.5 bg-muted p-2 rounded text-[11px]">
                            {activeViewEod.other_info}
                          </span>
                        </div>
                      )}
                      {!activeViewEod.expense_reason && !activeViewEod.other_info && (
                        <p className="text-muted-foreground italic text-[11px]">No notes submitted.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Total Block */}
              <div className="bg-primary/5 p-4 rounded-xl flex items-center justify-between border">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Recorded Gross Sales Total</p>
                  <p className="text-[10px] text-muted-foreground">Sum of card, cash, and app channels</p>
                </div>
                <p className="text-2xl font-black text-primary">
                  £{activeViewEod.total_sale.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>

              <DialogFooter className="pt-2 border-t">
                <Button variant="secondary" onClick={() => setActiveViewEod(null)} size="sm">
                  Close Detail View
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
