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

  // ── Date and Week Helpers ──────────────────────────────────────────────────
  const getWeeksFromDate = (dateStr: string | Date) => {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return { rannaWeek: "—", financeWeek: "—" }
    const target = new Date(d.valueOf())
    const dayNr = (d.getDay() + 6) % 7
    target.setDate(target.getDate() - dayNr + 3)
    const firstThursday = target.valueOf()
    target.setMonth(0, 1)
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7)
    }
    const weekNum = 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000)
    const year = d.getFullYear()
    const weekStr = String(weekNum).padStart(2, '0')
    return {
      rannaWeek: `${year}R${weekStr}`,
      financeWeek: `${year}F${weekStr}`
    }
  }

  const currentWeeks = useMemo(() => getWeeksFromDate(todayStr), [todayStr])

  // ── Form/Dialog States Update ──────────────────────────────────────────────
  const [payoutForm, setPayoutForm] = useState({
    week_reference: "",
    platform: "Just Eat",
    amount: "",
    settlement_date: "",
    notes: "",
    settlement_start_date: "",
    settlement_end_date: "",
  })

  // Auto-populate payout week reference when start date changes
  useEffect(() => {
    if (payoutForm.settlement_start_date) {
      const { rannaWeek } = getWeeksFromDate(payoutForm.settlement_start_date)
      if (rannaWeek !== "—") {
        setPayoutForm(prev => ({ ...prev, week_reference: rannaWeek }))
      }
    }
  }, [payoutForm.settlement_start_date])

  // ── Pre-calculate columns & calculations defensively ───────────────────────
  const eodReportsWithCalculations = useMemo(() => {
    return eodReports.map((r: any) => {
      const grossActualSale = 
        (r.ranna_cash ?? 0) + (r.ranna_card ?? 0) +
        (r.online_cash ?? 0) + (r.online_card ?? 0) +
        (r.just_eat_cash ?? 0) + (r.just_eat_card ?? 0) + (r.just_eat_delivery ?? 0) +
        (r.uber ?? 0) + (r.uber_ranna_deli ?? 0) + (r.uber_delivery ?? 0) +
        (r.deliveroo ?? 0) + (r.other_cash_in_bag ?? 0) +
        (r.tip_card ?? 0) + (r.tip_cash ?? 0)
        
      const totalDiscounts = 
        (r.discount ?? 0) + (r.loyalty_discount ?? 0) +
        (r.collection_discount ?? 0) + (r.pointers_discount ?? 0) +
        (r.voucher_discount ?? 0) + (r.charity ?? 0) + (r.staff_discount ?? 0)
        
      const totalTips = (r.tip_card ?? 0) + (r.tip_cash ?? 0)
      
      const totalOrders = 
        (r.total_ranna_store_orders ?? 0) +
        (r.total_ranna_online_orders ?? 0) +
        (r.total_je_orders ?? 0) +
        (r.total_uber_orders ?? 0) +
        (r.total_deliveroo_orders ?? 0)

      const expectedCash = 
        130 + 
        ((r.ranna_cash ?? 0) + (r.online_cash ?? 0) + (r.just_eat_cash ?? 0) + (r.other_cash_in_bag ?? 0) + (r.tip_cash ?? 0)) - 
        ((r.expense_amount ?? 0) + (r.card_expense ?? 0) + (r.cash_tip_expense ?? 0) + (r.other_loss ?? 0) + (r.any_other_loss ?? 0))

      return {
        ...r,
        grossActualSale,
        totalDiscounts,
        totalTips,
        totalOrders,
        expectedCash
      }
    })
  }, [eodReports])

  // Branch-date map for WoW comparisons
  const reportsMap = useMemo(() => {
    const map: Record<string, any> = {}
    eodReportsWithCalculations.forEach(r => {
      map[`${r.branch.toLowerCase().replace(/\s+/g,'')}_${r.report_date}`] = r
    })
    return map
  }, [eodReportsWithCalculations])

  // Get report from 7 days ago (same branch)
  const getPrevWeekSale = (r: any) => {
    const dateObj = new Date(r.report_date)
    dateObj.setDate(dateObj.getDate() - 7)
    const prevDateStr = dateObj.toISOString().split('T')[0]
    const key = `${r.branch.toLowerCase().replace(/\s+/g,'')}_${prevDateStr}`
    return reportsMap[key]?.grossActualSale ?? null
  }

  // Get report from yesterday (same branch)
  const getPrevDayTill = (r: any) => {
    const dateObj = new Date(r.report_date)
    dateObj.setDate(dateObj.getDate() - 1)
    const prevDateStr = dateObj.toISOString().split('T')[0]
    const key = `${r.branch.toLowerCase().replace(/\s+/g,'')}_${prevDateStr}`
    return reportsMap[key]?.total_cash_in_till ?? null
  }

  // Payout variance lookup
  const getPayoutVariance = (payout: any) => {
    if (!payout.settlement_start_date || !payout.settlement_end_date) return null
    const reportsInWeek = eodReportsWithCalculations.filter(r => 
      r.report_date >= payout.settlement_start_date! && 
      r.report_date <= payout.settlement_end_date!
    )
    let reportedSum = 0
    const plat = payout.platform.toLowerCase()
    if (plat === 'just eat') {
      reportedSum = reportsInWeek.reduce((sum, r) => 
        sum + (r.just_eat_card ?? 0) + (r.just_eat_cash ?? 0) + (r.just_eat_delivery ?? 0), 0)
    } else if (plat === 'uber' || plat === 'uber eats') {
      reportedSum = reportsInWeek.reduce((sum, r) => 
        sum + (r.uber ?? 0) + (r.uber_ranna_deli ?? 0) + (r.uber_delivery ?? 0), 0)
    } else if (plat === 'deliveroo') {
      reportedSum = reportsInWeek.reduce((sum, r) => sum + (r.deliveroo ?? 0), 0)
    }
    return payout.amount - reportedSum
  }

  // ── Filtering Logic ─────────────────────────────────────────────────────────
  const filteredEods = useMemo(() => {
    return eodReportsWithCalculations.filter((report) => {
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
  }, [eodReportsWithCalculations, selectedBranch, startDate, endDate, searchQuery])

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
    const todayReports = eodReportsWithCalculations.filter(
      (r) =>
        r.report_date === todayStr &&
        (selectedBranch === "all" ||
          r.branch.toLowerCase().replace(/\s+/g, "") ===
            selectedBranch.toLowerCase().replace(/\s+/g, ""))
    )
    const todaySales = todayReports.reduce((sum, r) => sum + r.grossActualSale, 0)
    
    // Today's Orders (Sum actual total orders if available, otherwise fallback to avg calculation)
    const totalActualOrdersToday = todayReports.reduce((sum, r) => sum + (r.totalOrders || 0), 0)
    const todayOrders = totalActualOrdersToday > 0 ? totalActualOrdersToday : Math.round(todaySales / 18)

    // Today's platform orders breakdown
    const todayStoreOrders = todayReports.reduce((sum, r) => sum + (r.total_ranna_store_orders ?? 0), 0)
    const todayOnlineOrders = todayReports.reduce((sum, r) => sum + (r.total_ranna_online_orders ?? 0), 0)
    const todayJeOrders = todayReports.reduce((sum, r) => sum + (r.total_je_orders ?? 0), 0)
    const todayUberOrders = todayReports.reduce((sum, r) => sum + (r.total_uber_orders ?? 0), 0)
    const todayDeliverooOrders = todayReports.reduce((sum, r) => sum + (r.total_deliveroo_orders ?? 0), 0)

    // This Week's Sales
    const weekSales = eodReportsWithCalculations
      .filter(
        (r) =>
          isThisWeek(r.report_date) &&
          (selectedBranch === "all" ||
            r.branch.toLowerCase().replace(/\s+/g, "") ===
              selectedBranch.toLowerCase().replace(/\s+/g, ""))
      )
      .reduce((sum, r) => sum + r.grossActualSale, 0)

    // Last Week's Sales for Week-on-Week diff
    const isLastWeek = (dateStr: string) => {
      const d = new Date(dateStr)
      d.setHours(0, 0, 0, 0)
      const now = new Date()
      const day = now.getDay()
      const diff = now.getDate() - day + (day === 0 ? -6 : 1) - 7 // Monday of last week
      const startOfLastWeek = new Date(now.setDate(diff))
      startOfLastWeek.setHours(0, 0, 0, 0)
      const endOfLastWeek = new Date(startOfLastWeek)
      endOfLastWeek.setDate(startOfLastWeek.getDate() + 6)
      endOfLastWeek.setHours(23, 59, 59, 999)
      return d >= startOfLastWeek && d <= endOfLastWeek
    }

    const lastWeekSales = eodReportsWithCalculations
      .filter(
        (r) =>
          isLastWeek(r.report_date) &&
          (selectedBranch === "all" ||
            r.branch.toLowerCase().replace(/\s+/g, "") ===
              selectedBranch.toLowerCase().replace(/\s+/g, ""))
      )
      .reduce((sum, r) => sum + r.grossActualSale, 0)

    const wowSaleDiff = weekSales - lastWeekSales

    // This Month's Sales
    const monthSales = eodReportsWithCalculations
      .filter(
        (r) =>
          isThisMonth(r.report_date) &&
          (selectedBranch === "all" ||
            r.branch.toLowerCase().replace(/\s+/g, "") ===
              selectedBranch.toLowerCase().replace(/\s+/g, ""))
      )
      .reduce((sum, r) => sum + r.grossActualSale, 0)

    // Cash in Bags (Sum over filtered EOD logs)
    const cashInBags = filteredEods.reduce((sum, r) => sum + (r.total_cash_in_bag || 0), 0)

    // Tips calculations
    const totalTips = filteredEods.reduce((sum, r) => sum + (r.totalTips || 0), 0)
    const tipCardSum = filteredEods.reduce((sum, r) => sum + (r.tip_card ?? 0), 0)
    const tipCashSum = filteredEods.reduce((sum, r) => sum + (r.tip_cash ?? 0), 0)

    // Discounts calculations
    const discountSum = filteredEods.reduce((sum, r) => sum + (r.discount ?? 0), 0)
    const loyaltyDiscountSum = filteredEods.reduce((sum, r) => sum + (r.loyalty_discount ?? 0), 0)
    const collectionDiscountSum = filteredEods.reduce((sum, r) => sum + (r.collection_discount ?? 0), 0)
    const pointersDiscountSum = filteredEods.reduce((sum, r) => sum + (r.pointers_discount ?? 0), 0)
    const voucherDiscountSum = filteredEods.reduce((sum, r) => sum + (r.voucher_discount ?? 0), 0)
    const charitySum = filteredEods.reduce((sum, r) => sum + (r.charity ?? 0), 0)
    const staffDiscountSum = filteredEods.reduce((sum, r) => sum + (r.staff_discount ?? 0), 0)
    const totalDiscountsSum = filteredEods.reduce((sum, r) => sum + (r.totalDiscounts ?? 0), 0)

    // Refunds calculations
    const totalRefundSum = filteredEods.reduce((sum, r) => sum + (r.total_refund ?? 0), 0)
    const totalRefundCountSum = filteredEods.reduce((sum, r) => sum + (r.total_refund_count ?? 0), 0)

    return {
      todaySales,
      todayOrders,
      todayStoreOrders,
      todayOnlineOrders,
      todayJeOrders,
      todayUberOrders,
      todayDeliverooOrders,
      weekSales,
      wowSaleDiff,
      monthSales,
      cashInBags,
      totalTips,
      tipCardSum,
      tipCashSum,
      discountSum,
      loyaltyDiscountSum,
      collectionDiscountSum,
      pointersDiscountSum,
      voucherDiscountSum,
      charitySum,
      staffDiscountSum,
      totalDiscountsSum,
      totalRefundSum,
      totalRefundCountSum
    }
  }, [eodReportsWithCalculations, filteredEods, selectedBranch, todayStr])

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
      dailyMap[r.report_date] = (dailyMap[r.report_date] || 0) + r.grossActualSale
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
      storeMap[r.branch] = (storeMap[r.branch] || 0) + r.grossActualSale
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
      justEat += (r.just_eat_card || 0) + (r.just_eat_cash || 0) + (r.just_eat_delivery || 0)
      uber += (r.uber || 0) + (r.uber_ranna_deli || 0) + (r.uber_delivery || 0)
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
      item.gross += r.grossActualSale
      
      // Net Sales 20% = Gross / 1.20. VAT = Gross - Net
      const net20 = r.grossActualSale / 1.20
      item.vat20Net += net20
      item.vat20Amount += r.grossActualSale - net20

      // Net Sales 14% Flat Rate = Gross * 0.86. VAT = Gross * 0.14
      const vat14 = r.grossActualSale * 0.14
      const net14 = r.grossActualSale - vat14
      item.vat14Net += net14
      item.vat14Amount += vat14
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
      type: "Cash Expense" | "Card Expense" | "Cash Tip Expense" | "Loss"
      amount: number
      reason: string
      submitted_by: string
      sheet_completed: boolean
    }> = []

    filteredEods.forEach((r) => {
      // Cash Expense
      if (r.expense_amount > 0) {
        items.push({
          id: `${r.id}-cash-exp`,
          date: r.report_date,
          branch: r.branch,
          type: "Cash Expense",
          amount: r.expense_amount,
          reason: r.expense_reason || "Unspecified cash expense",
          submitted_by: r.submitted_by || "Staff",
          sheet_completed: !!r.expense_sheet_completed
        })
      }
      // Card Expense
      if (r.card_expense > 0) {
        items.push({
          id: `${r.id}-card-exp`,
          date: r.report_date,
          branch: r.branch,
          type: "Card Expense",
          amount: r.card_expense,
          reason: r.expense_reason || "Unspecified card expense",
          submitted_by: r.submitted_by || "Staff",
          sheet_completed: !!r.expense_sheet_completed
        })
      }
      // Cash Tip Expense
      if (r.cash_tip_expense > 0) {
        items.push({
          id: `${r.id}-tip-exp`,
          date: r.report_date,
          branch: r.branch,
          type: "Cash Tip Expense",
          amount: r.cash_tip_expense,
          reason: "Cash Tip Payout",
          submitted_by: r.submitted_by || "Staff",
          sheet_completed: !!r.expense_sheet_completed
        })
      }
      // Till Losses
      if (r.other_loss > 0 || r.any_other_loss > 0) {
        const lossAmt = (r.other_loss ?? 0) + (r.any_other_loss ?? 0)
        items.push({
          id: `${r.id}-loss`,
          date: r.report_date,
          branch: r.branch,
          type: "Loss",
          amount: lossAmt,
          reason: r.loss_reason || r.other_info || "Unspecified till shortage / loss",
          submitted_by: r.submitted_by || "Staff",
          sheet_completed: false
        })
      }
    })

    return items.sort((a, b) => b.date.localeCompare(a.date))
  }, [filteredEods])

  const expensesTotals = useMemo(() => {
    let cashExpenses = 0
    let cardExpenses = 0
    let cashTipExpenses = 0
    let losses = 0
    expensesList.forEach((item) => {
      if (item.type === "Cash Expense") cashExpenses += item.amount
      else if (item.type === "Card Expense") cardExpenses += item.amount
      else if (item.type === "Cash Tip Expense") cashTipExpenses += item.amount
      else losses += item.amount
    })
    return { 
      cashExpenses, 
      cardExpenses, 
      cashTipExpenses, 
      losses, 
      total: cashExpenses + cardExpenses + cashTipExpenses + losses 
    }
  }, [expensesList])

  const reportsWithExpenses = useMemo(() => {
    return filteredEods.filter((r) => 
      (r.expense_amount ?? 0) > 0 || 
      (r.card_expense ?? 0) > 0 || 
      (r.cash_tip_expense ?? 0) > 0 || 
      (r.other_loss ?? 0) > 0 || 
      (r.any_other_loss ?? 0) > 0
    ).sort((a, b) => b.report_date.localeCompare(a.report_date))
  }, [filteredEods])

  // ── Form Submissions ────────────────────────────────────────────────────────
  const handleAddPayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (
      !payoutForm.week_reference ||
      !payoutForm.amount ||
      !payoutForm.settlement_date ||
      !payoutForm.platform ||
      !payoutForm.settlement_start_date ||
      !payoutForm.settlement_end_date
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
        settlement_start_date: payoutForm.settlement_start_date,
        settlement_end_date: payoutForm.settlement_end_date
      })
      toast.success("Platform payout log successfully saved!")
      setPayoutForm({
        week_reference: "",
        platform: "Just Eat",
        amount: "",
        settlement_date: "",
        notes: "",
        settlement_start_date: "",
        settlement_end_date: "",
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
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-primary">Finance Dashboard</h1>
            <Badge variant="outline" className="text-[10px] py-0.5 px-2 bg-primary/5 text-primary border-primary/25 font-bold uppercase shrink-0">
              Ranna Week: {currentWeeks.rannaWeek}
            </Badge>
            <Badge variant="outline" className="text-[10px] py-0.5 px-2 bg-amber-500/5 text-amber-800 border-amber-500/25 font-bold uppercase shrink-0">
              Finance Week: {currentWeeks.financeWeek}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Consolidated overview of restaurant sales, VAT calculations, platform audits, cash recon, and financial documentation.
          </p>
        </div>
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
        <TabsList className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 h-auto p-1 bg-muted rounded-xl border">
          <TabsTrigger value="overview" className="py-2 text-xs font-medium">Overview</TabsTrigger>
          <TabsTrigger value="revenue" className="py-2 text-xs font-medium">Revenue</TabsTrigger>
          <TabsTrigger value="discounts" className="py-2 text-xs font-medium">Discounts</TabsTrigger>
          <TabsTrigger value="refunds" className="py-2 text-xs font-medium">Refunds</TabsTrigger>
          <TabsTrigger value="vat" className="py-2 text-xs font-medium">VAT Audit</TabsTrigger>
          <TabsTrigger value="reconciliation" className="py-2 text-xs font-medium">Till Recon</TabsTrigger>
          <TabsTrigger value="expenses" className="py-2 text-xs font-medium">Expenses</TabsTrigger>
          <TabsTrigger value="payouts" className="py-2 text-xs font-medium">Payouts</TabsTrigger>
          <TabsTrigger value="records" className="py-2 text-xs font-medium">Documents</TabsTrigger>
        </TabsList>

        {/* ── 1. Overview Tab ────────────────────────────────────────────────── */}
        <TabsContent value="overview" className="mt-4 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4 flex flex-col justify-between h-full min-h-[110px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">Today's Sales</p>
                    <p className="text-xl font-bold tracking-tight text-primary">
                      £{metrics.todaySales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-primary/10 text-primary rounded-lg p-2">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-100 text-[9px] py-0 px-1 font-medium">Live</Badge>
                  <span className="text-[9px] text-muted-foreground">From daily logs</span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4 flex flex-col justify-between h-full min-h-[110px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">Orders Today</p>
                    <p className="text-xl font-bold tracking-tight text-primary">
                      {metrics.todayOrders}
                    </p>
                  </div>
                  <div className="bg-emerald-500/10 text-emerald-800 rounded-lg p-2">
                    <Sparkles className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-1.5 text-[8px] text-muted-foreground leading-normal grid grid-cols-2 gap-x-2 border-t pt-1">
                  <span className="truncate">Store: {metrics.todayStoreOrders}</span>
                  <span className="truncate">Web: {metrics.todayOnlineOrders}</span>
                  <span className="truncate">JE: {metrics.todayJeOrders}</span>
                  <span className="truncate">Uber: {metrics.todayUberOrders}</span>
                  <span className="truncate col-span-2">Deliveroo: {metrics.todayDeliverooOrders}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4 flex flex-col justify-between h-full min-h-[110px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">Sales This Week</p>
                    <p className="text-xl font-bold tracking-tight text-primary">
                      £{metrics.weekSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-secondary/20 text-secondary-foreground rounded-lg p-2">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-2 text-[9px] text-muted-foreground">Current week (Mon–Sun)</div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4 flex flex-col justify-between h-full min-h-[110px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">WoW Sale Diff</p>
                    <p className={`text-xl font-bold tracking-tight ${metrics.wowSaleDiff >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                      {metrics.wowSaleDiff >= 0 ? "+" : "-"}£{Math.abs(metrics.wowSaleDiff).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className={`rounded-lg p-2 ${metrics.wowSaleDiff >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50/60 text-rose-600"}`}>
                    {metrics.wowSaleDiff >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  </div>
                </div>
                <div className="mt-2 text-[9px] text-muted-foreground font-medium flex items-center gap-1">
                  <span>vs Last Week</span>
                  <span className={metrics.wowSaleDiff >= 0 ? "text-emerald-600" : "text-rose-600"}>
                    {metrics.wowSaleDiff >= 0 ? "↑" : "↓"}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4 flex flex-col justify-between h-full min-h-[110px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">Total TIPs</p>
                    <p className="text-xl font-bold tracking-tight text-primary">
                      £{metrics.totalTips.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-amber-500/10 text-amber-800 rounded-lg p-2">
                    <DollarSign className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-2 text-[9px] text-muted-foreground font-medium flex justify-between">
                  <span>Card: £{metrics.tipCardSum.toFixed(0)}</span>
                  <span>Cash: £{metrics.tipCashSum.toFixed(0)}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4 flex flex-col justify-between h-full min-h-[110px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">Cash in Bags</p>
                    <p className="text-xl font-bold tracking-tight text-primary">
                      £{metrics.cashInBags.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-amber-50 text-amber-700 rounded-lg p-2">
                    <Receipt className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-2 text-[9px] text-muted-foreground">Total bagged cash logs</div>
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
                          const gross = reports.reduce((sum, r) => sum + (r.grossActualSale ?? 0), 0)
                          const cash = reports.reduce((sum, r) => sum + (r.total_cash_in_bag ?? 0), 0)

                          // Simple expected vs actual variance check
                          const totalExpectedCash = reports.reduce((sum, r) => sum + (r.expectedCash ?? 130), 0)
                          const totalActualCash = reports.reduce(
                            (sum, r) => sum + ((r.total_cash_in_till ?? 0) + (r.total_cash_in_bag ?? 0)),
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
                <Table className="text-xs whitespace-nowrap">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Ranna Cash</TableHead>
                      <TableHead className="text-right">Ranna Card</TableHead>
                      <TableHead className="text-right">Store Orders</TableHead>
                      <TableHead className="text-right">Online Cash</TableHead>
                      <TableHead className="text-right">Online Card</TableHead>
                      <TableHead className="text-right">Online Orders</TableHead>
                      <TableHead className="text-right">JE Cash</TableHead>
                      <TableHead className="text-right">JE Card</TableHead>
                      <TableHead className="text-right">JE Delivery</TableHead>
                      <TableHead className="text-right">JE Orders</TableHead>
                      <TableHead className="text-right">Uber Sales</TableHead>
                      <TableHead className="text-right">Uber Deli</TableHead>
                      <TableHead className="text-right">Uber Delivery</TableHead>
                      <TableHead className="text-right">Uber Orders</TableHead>
                      <TableHead className="text-right">Deliveroo</TableHead>
                      <TableHead className="text-right">Deli Orders</TableHead>
                      <TableHead className="text-right">TIP Card</TableHead>
                      <TableHead className="text-right">TIP Cash</TableHead>
                      <TableHead className="text-right">Other Cash</TableHead>
                      <TableHead>Other Reason</TableHead>
                      <TableHead className="text-right font-semibold text-primary">Gross Actual Sale</TableHead>
                      <TableHead className="text-right font-semibold">WoW Change</TableHead>
                      <TableHead className="text-right">Bagged Cash</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEods.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={26} className="text-center text-muted-foreground py-12">
                          No daily reports matches the current filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEods.map((r) => {
                        const prevWeekSale = getPrevWeekSale(r)
                        const wowDiff = prevWeekSale !== null ? r.grossActualSale - prevWeekSale : null
                        
                        return (
                          <TableRow key={r.id} className="hover:bg-muted/20">
                            <TableCell className="font-semibold whitespace-nowrap">
                              {formatDate(r.report_date)}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">{r.branch}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.ranna_cash ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.ranna_card ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{r.total_ranna_store_orders ?? 0}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.online_cash ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.online_card ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{r.total_ranna_online_orders ?? 0}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.just_eat_cash ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.just_eat_card ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.just_eat_delivery ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{r.total_je_orders ?? 0}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.uber ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.uber_ranna_deli ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.uber_delivery ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{r.total_uber_orders ?? 0}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.deliveroo ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{r.total_deliveroo_orders ?? 0}</TableCell>
                            <TableCell className="text-right text-amber-700">£{(r.tip_card ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-amber-700">£{(r.tip_cash ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.other_cash_in_bag ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="max-w-[120px] truncate text-muted-foreground" title={r.other_cash_reason}>{r.other_cash_reason || "—"}</TableCell>
                            <TableCell className="text-right font-bold text-primary">
                              £{r.grossActualSale.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {wowDiff !== null ? (
                                <span className={`flex items-center justify-end gap-1 ${wowDiff >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                                  {wowDiff >= 0 ? "↑" : "↓"} £{Math.abs(wowDiff).toFixed(2)}
                                </span>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-emerald-800">
                              £{(r.total_cash_in_bag ?? 0).toFixed(2)}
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

        {/* ── Discounts Tab ─────────────────────────────────────────── */}
        <TabsContent value="discounts" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Total Discounts & Deductions
                </p>
                <p className="text-xl font-bold text-primary">
                  £{(metrics.totalDiscountsSum ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  General & Loyalty
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{((metrics.discountSum ?? 0) + (metrics.loyaltyDiscountSum ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Collection & Pointers
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{((metrics.collectionDiscountSum ?? 0) + (metrics.pointersDiscountSum ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Vouchers & Staff
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{((metrics.voucherDiscountSum ?? 0) + (metrics.staffDiscountSum ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1 text-amber-700">
                  Charity Deductions
                </p>
                <p className="text-xl font-bold text-amber-800">
                  £{(metrics.charitySum ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Daily Discount Logs</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="text-xs whitespace-nowrap">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Promo/Discount</TableHead>
                      <TableHead className="text-right">Loyalty</TableHead>
                      <TableHead className="text-right">Collection</TableHead>
                      <TableHead className="text-right">Pointers</TableHead>
                      <TableHead className="text-right">Voucher</TableHead>
                      <TableHead className="text-right">Staff</TableHead>
                      <TableHead className="text-right">Charity</TableHead>
                      <TableHead className="text-right font-semibold text-primary">Total Discounts</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEods.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center text-muted-foreground py-12">
                          No discount logs found matching filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {filteredEods.map((r) => (
                          <TableRow key={r.id} className="hover:bg-muted/20">
                            <TableCell className="font-semibold">{formatDate(r.report_date)}</TableCell>
                            <TableCell>{r.branch}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.discount ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.loyalty_discount ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.collection_discount ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.pointers_discount ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.voucher_discount ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.staff_discount ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">£{(r.charity ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right font-bold text-primary">£{(r.totalDiscounts ?? 0).toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-primary/5 hover:bg-primary/10 font-bold border-t-2">
                          <TableCell colSpan={2}>Grand Total</TableCell>
                          <TableCell className="text-right">£{(metrics.discountSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">£{(metrics.loyaltyDiscountSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">£{(metrics.collectionDiscountSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">£{(metrics.pointersDiscountSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">£{(metrics.voucherDiscountSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">£{(metrics.staffDiscountSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">£{(metrics.charitySum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right text-primary">£{(metrics.totalDiscountsSum ?? 0).toFixed(2)}</TableCell>
                        </TableRow>
                      </>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Refunds Tab ───────────────────────────────────────────── */}
        <TabsContent value="refunds" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Total Refunds & Cancellations
                </p>
                <p className="text-xl font-bold text-rose-700">
                  £{(metrics.totalRefundSum ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Refund Order Count
                </p>
                <p className="text-xl font-bold text-slate-800">
                  {metrics.totalRefundCountSum ?? 0} orders
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Average Refund Value
                </p>
                <p className="text-xl font-bold text-slate-800">
                  £{((metrics.totalRefundCountSum ?? 0) > 0 ? (metrics.totalRefundSum ?? 0) / (metrics.totalRefundCountSum ?? 1) : 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Refund & Cancellation Logs</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Refund Amount</TableHead>
                      <TableHead className="text-right">Order Count</TableHead>
                      <TableHead>Refund / Cancellation Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEods.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                          No refund logs found matching filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {filteredEods.map((r) => (
                          <TableRow key={r.id} className="hover:bg-muted/20">
                            <TableCell className="font-semibold">{formatDate(r.report_date)}</TableCell>
                            <TableCell>{r.branch}</TableCell>
                            <TableCell className="text-right font-semibold text-rose-700">£{(r.total_refund ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{r.total_refund_count ?? 0}</TableCell>
                            <TableCell className="text-muted-foreground max-w-xs truncate" title={r.refund_reason || "No reason specified"}>
                              {r.refund_reason || "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-primary/5 hover:bg-primary/10 font-bold border-t-2">
                          <TableCell colSpan={2}>Grand Total</TableCell>
                          <TableCell className="text-right text-rose-700">£{(metrics.totalRefundSum ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right">{(metrics.totalRefundCountSum ?? 0)}</TableCell>
                          <TableCell className="text-muted-foreground">—</TableCell>
                        </TableRow>
                      </>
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

          <Card className="bg-amber-500/5 border border-amber-500/20">
            <CardContent className="p-4 flex items-start gap-3 text-xs text-amber-900">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-amber-700" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-800">Third-Party Platform Commission VAT Note</p>
                <p className="text-muted-foreground leading-relaxed">
                  Platform commission charges invoiced by Just Eat, Uber Eats, and Deliveroo are typically subject to standard 20% VAT reverse charge rules. 
                  Make sure to cross-reference platform weekly commission statements in the Documents Vault with the payout deductions shown under the Payouts tab to ensure full compliance.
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
                Audits ending physical cash (bagged + drawer float) against expected cash (float baseline (£130) + cash inflows - outflow expenses - till losses).
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="text-xs whitespace-nowrap">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Cash Inflow</TableHead>
                      <TableHead className="text-right text-rose-700">Outflow Expenses</TableHead>
                      <TableHead className="text-right text-rose-700">Till Losses</TableHead>
                      <TableHead className="text-right font-medium">Expected Cash</TableHead>
                      <TableHead className="text-right">Bagged Cash</TableHead>
                      <TableHead className="text-right">Till Float</TableHead>
                      <TableHead className="text-right">Baseline Diff (£130)</TableHead>
                      <TableHead className="text-right">vs Yesterday</TableHead>
                      <TableHead className="text-right font-semibold">Cash Variance</TableHead>
                      <TableHead>Loss Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEods.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={12} className="text-center text-muted-foreground py-12">
                          No EOD reports logged to reconcile.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEods.map((r) => {
                        const cashInflow = (r.ranna_cash ?? 0) + (r.online_cash ?? 0) + (r.just_eat_cash ?? 0) + (r.other_cash_in_bag ?? 0) + (r.tip_cash ?? 0)
                        const outflowExpenses = (r.expense_amount ?? 0) + (r.card_expense ?? 0) + (r.cash_tip_expense ?? 0)
                        const tillLosses = (r.other_loss ?? 0) + (r.any_other_loss ?? 0)
                        const expected = r.expectedCash
                        const actual = (r.total_cash_in_till ?? 0) + (r.total_cash_in_bag ?? 0)
                        const variance = actual - expected
                        const floatVariance = (r.total_cash_in_till ?? 0) - 130
                        
                        const prevDayTill = getPrevDayTill(r)
                        const prevDayDiff = prevDayTill !== null ? (r.total_cash_in_till ?? 0) - prevDayTill : null

                        return (
                          <TableRow key={r.id} className="hover:bg-muted/20">
                            <TableCell className="font-semibold whitespace-nowrap">
                              {formatDate(r.report_date)}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">{r.branch}</TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              £{cashInflow.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-rose-600">
                              £{outflowExpenses.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-rose-600">
                              £{tillLosses.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right font-medium text-slate-800">
                              £{expected.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-emerald-800">
                              £{(r.total_cash_in_bag ?? 0).toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground font-semibold">
                              £{(r.total_cash_in_till ?? 0).toFixed(2)}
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
                              {floatVariance === 0 ? "—" : `${floatVariance < 0 ? "-" : "+"}£${Math.abs(floatVariance).toFixed(2)}`}
                            </TableCell>
                            <TableCell
                              className={`text-right font-medium ${
                                prevDayDiff === null || prevDayDiff === 0
                                  ? "text-muted-foreground"
                                  : prevDayDiff < 0
                                  ? "text-rose-700"
                                  : "text-emerald-700"
                              }`}
                            >
                              {prevDayDiff === null ? "—" : `${prevDayDiff < 0 ? "↓" : "↑"} £${Math.abs(prevDayDiff).toFixed(2)}`}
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
                            <TableCell className="max-w-[150px] truncate text-muted-foreground" title={r.loss_reason || r.other_info || ""}>
                              {r.loss_reason || r.other_info || "—"}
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

          <Card className="bg-primary/5 border border-primary/20">
            <CardContent className="p-4 flex items-start gap-3 text-xs text-primary">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Card Settlement Reconciliation Policy</p>
                <p className="text-muted-foreground leading-relaxed">
                  All card transactions processed via PDQ terminals (direct card and online channels) are settled directly to the bank account within 1-3 business days. 
                  Reconciliation does not count card receipts as physical drawer cash. Physical cash balances are verified against standard £130 till floats, with bagged cash deposits tracked independently.
                </p>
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
                  Total Cash/Card Outflow (Expenses)
                </p>
                <p className="text-xl font-bold text-rose-700">
                  £{((expensesTotals.cashExpenses ?? 0) + (expensesTotals.cardExpenses ?? 0) + (expensesTotals.cashTipExpenses ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Total Till Shortages & Losses
                </p>
                <p className="text-xl font-bold text-rose-700">
                  £{(expensesTotals.losses ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-rose-50/50 border border-rose-100">
              <CardContent className="p-4">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1">
                  Combined Deductions
                </p>
                <p className="text-xl font-bold text-rose-800">
                  £{(expensesTotals.total ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Expense Log</CardTitle>
              <CardDescription className="text-xs">
                Audited list of cash payments, card purchases, tips, and branch losses declared on EOD forms.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="text-xs whitespace-nowrap">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Cash Expense</TableHead>
                      <TableHead className="text-right">Card Expense</TableHead>
                      <TableHead className="text-right">Cash Tip Exp</TableHead>
                      <TableHead className="text-center">Sheet Completed?</TableHead>
                      <TableHead className="text-right">Till Losses/Shorts</TableHead>
                      <TableHead>Reason / Notes</TableHead>
                      <TableHead>Logged By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reportsWithExpenses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center text-muted-foreground py-12">
                          No expenses or losses logged in this date range.
                        </TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {reportsWithExpenses.map((r) => {
                          const tillLoss = (r.other_loss ?? 0) + (r.any_other_loss ?? 0)
                          
                          return (
                            <TableRow key={r.id} className="hover:bg-muted/20">
                              <TableCell className="font-semibold">{formatDate(r.report_date)}</TableCell>
                              <TableCell>{r.branch}</TableCell>
                              <TableCell className="text-right text-rose-700 font-medium">
                                {r.expense_amount > 0 ? `£${r.expense_amount.toFixed(2)}` : "—"}
                              </TableCell>
                              <TableCell className="text-right text-rose-700 font-medium">
                                {r.card_expense > 0 ? `£${r.card_expense.toFixed(2)}` : "—"}
                              </TableCell>
                              <TableCell className="text-right text-rose-700 font-medium">
                                {r.cash_tip_expense > 0 ? `£${r.cash_tip_expense.toFixed(2)}` : "—"}
                              </TableCell>
                              <TableCell className="text-center">
                                {r.expense_amount > 0 || r.card_expense > 0 || r.cash_tip_expense > 0 ? (
                                  <Badge 
                                    variant="outline" 
                                    className={r.expense_sheet_completed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}
                                  >
                                    {r.expense_sheet_completed ? "Yes" : "No"}
                                  </Badge>
                                ) : "—"}
                              </TableCell>
                              <TableCell className="text-right text-rose-800 font-bold">
                                {tillLoss > 0 ? `£${tillLoss.toFixed(2)}` : "—"}
                              </TableCell>
                              <TableCell className="max-w-[200px] truncate" title={r.loss_reason || r.expense_reason || ""}>
                                {r.loss_reason || r.expense_reason || "—"}
                              </TableCell>
                              <TableCell className="text-muted-foreground">{r.submitted_by || "Staff"}</TableCell>
                            </TableRow>
                          )
                        })}
                        <TableRow className="bg-primary/5 hover:bg-primary/10 font-bold border-t-2">
                          <TableCell colSpan={2}>Grand Total</TableCell>
                          <TableCell className="text-right text-rose-700">£{(expensesTotals.cashExpenses ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right text-rose-700">£{(expensesTotals.cardExpenses ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-right text-rose-700">£{(expensesTotals.cashTipExpenses ?? 0).toFixed(2)}</TableCell>
                          <TableCell className="text-center">—</TableCell>
                          <TableCell className="text-right text-rose-800">£{(expensesTotals.losses ?? 0).toFixed(2)}</TableCell>
                          <TableCell colSpan={2} className="text-primary text-right">Total Outflow: £{(expensesTotals.total ?? 0).toFixed(2)}</TableCell>
                        </TableRow>
                      </>
                    )}
                  </TableBody>
                </Table>
              </div>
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
                        <Label htmlFor="payout_start_date" className="text-xs font-semibold">
                          Settlement Start Date (Mon)
                        </Label>
                        <Input
                          id="payout_start_date"
                          type="date"
                          value={payoutForm.settlement_start_date}
                          onChange={(e) =>
                            setPayoutForm((prev) => ({ ...prev, settlement_start_date: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="payout_end_date" className="text-xs font-semibold">
                          Settlement End Date (Sun)
                        </Label>
                        <Input
                          id="payout_end_date"
                          type="date"
                          value={payoutForm.settlement_end_date}
                          onChange={(e) =>
                            setPayoutForm((prev) => ({ ...prev, settlement_end_date: e.target.value }))
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="payout_week" className="text-xs font-semibold">
                          Week Reference (Auto)
                        </Label>
                        <Input
                          id="payout_week"
                          placeholder="Calculated week reference"
                          value={payoutForm.week_reference}
                          readOnly
                          required
                          className="h-9 text-xs bg-muted"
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
                    <TableHead>Settlement Period</TableHead>
                    <TableHead>Week Ref</TableHead>
                    <TableHead>Platform</TableHead>
                    <TableHead className="text-right font-medium">Reported EOD Sum</TableHead>
                    <TableHead className="text-right font-medium">Settled Amount</TableHead>
                    <TableHead className="text-right font-semibold">Variance</TableHead>
                    <TableHead>Transaction Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayouts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-12">
                        No settlements logged in this range.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPayouts.map((p) => {
                      const reportedSum = (() => {
                        const startD = p.settlement_start_date
                        const endD = p.settlement_end_date
                        if (!startD || !endD) return null
                        const reportsInWeek = eodReportsWithCalculations.filter(r => 
                          r.report_date >= startD && 
                          r.report_date <= endD
                        )
                        const plat = p.platform.toLowerCase()
                        if (plat === 'just eat') {
                          return reportsInWeek.reduce((sum, r) => 
                            sum + (r.just_eat_card ?? 0) + (r.just_eat_cash ?? 0) + (r.just_eat_delivery ?? 0), 0)
                        } else if (plat === 'uber' || plat === 'uber eats') {
                          return reportsInWeek.reduce((sum, r) => 
                            sum + (r.uber ?? 0) + (r.uber_ranna_deli ?? 0) + (r.uber_delivery ?? 0), 0)
                        } else if (plat === 'deliveroo') {
                          return reportsInWeek.reduce((sum, r) => sum + (r.deliveroo ?? 0), 0)
                        }
                        return 0
                      })()

                      const variance = reportedSum !== null ? p.amount - reportedSum : null

                      return (
                        <TableRow key={p.id} className="hover:bg-muted/20">
                          <TableCell className="font-semibold">
                            {formatDate(p.settlement_date)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-muted-foreground">
                            {p.settlement_start_date && p.settlement_end_date ? (
                              `${formatDate(p.settlement_start_date)} to ${formatDate(p.settlement_end_date)}`
                            ) : "—"}
                          </TableCell>
                          <TableCell>{p.week_reference}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-semibold">
                              {p.platform}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {reportedSum !== null ? `£${reportedSum.toFixed(2)}` : "—"}
                          </TableCell>
                          <TableCell className="text-right font-semibold text-primary">
                            £{p.amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            {variance !== null ? (
                              <span className={variance === 0 ? "text-emerald-600 font-semibold" : variance < 0 ? "text-rose-600 font-bold" : "text-amber-600 font-bold"}>
                                {variance === 0 ? "Balanced" : `${variance < 0 ? "-" : "+"}£${Math.abs(variance).toFixed(2)}`}
                              </span>
                            ) : "—"}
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
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border border-primary/20">
            <CardContent className="p-4 flex items-start gap-3 text-xs text-primary">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Platform Settlement Cycle & Lag Note</p>
                <p className="text-muted-foreground leading-relaxed">
                  Third-party platforms (Just Eat, Uber Eats, Deliveroo) settle weekly payments with a standard 3-5 day administrative processing delay. 
                  When comparing settled amounts to EOD reports, ensure the date range filters align exactly with the Monday-Sunday settlement cycle of the platform statements.
                </p>
              </div>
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-h-[60vh] overflow-y-auto pr-2">
                {/* 1. Revenue & Channel Volume */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Direct Sales & Volume
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Store Cash:</span>
                        <span className="font-semibold">£{(activeViewEod.ranna_cash ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Store Card:</span>
                        <span className="font-semibold">£{(activeViewEod.ranna_card ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b text-muted-foreground/80">
                        <span>Store Orders:</span>
                        <span>{activeViewEod.total_ranna_store_orders ?? 0}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Online Cash:</span>
                        <span className="font-semibold">£{(activeViewEod.online_cash ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Online Card:</span>
                        <span className="font-semibold">£{(activeViewEod.online_card ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b text-muted-foreground/80">
                        <span>Online Orders:</span>
                        <span>{activeViewEod.total_ranna_online_orders ?? 0}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Third-Party Platforms
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">JE Cash / Card / Deli:</span>
                        <span className="font-semibold">£{(activeViewEod.just_eat_cash ?? 0).toFixed(2)} / £{(activeViewEod.just_eat_card ?? 0).toFixed(2)} / £{(activeViewEod.just_eat_delivery ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b text-muted-foreground/80">
                        <span>Just Eat Orders:</span>
                        <span>{activeViewEod.total_je_orders ?? 0}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Uber / Deli / Delivery:</span>
                        <span className="font-semibold">£{(activeViewEod.uber ?? 0).toFixed(2)} / £{(activeViewEod.uber_ranna_deli ?? 0).toFixed(2)} / £{(activeViewEod.uber_delivery ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b text-muted-foreground/80">
                        <span>Uber Eats Orders:</span>
                        <span>{activeViewEod.total_uber_orders ?? 0}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Deliveroo Sales:</span>
                        <span className="font-semibold">£{(activeViewEod.deliveroo ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b text-muted-foreground/80">
                        <span>Deliveroo Orders:</span>
                        <span>{activeViewEod.total_deliveroo_orders ?? 0}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Discounts & Refunds */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Discounts & Promos
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">General Promo:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.discount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Loyalty Scheme:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.loyalty_discount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Collection Disc:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.collection_discount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Pointers Point:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.pointers_discount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Gift Vouchers:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.voucher_discount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Staff Discounts:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.staff_discount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Charity Drop:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.charity ?? 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Refunds & Cancels
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Refunds Amount:</span>
                        <span className="font-bold text-rose-700">£{(activeViewEod.total_refund ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Refund Order Count:</span>
                        <span className="font-semibold">{activeViewEod.total_refund_count ?? 0}</span>
                      </div>
                      {activeViewEod.refund_reason && (
                        <div className="py-1">
                          <span className="text-muted-foreground text-[10px]">Refund Reason:</span>
                          <span className="block mt-0.5 bg-muted px-2 py-1 rounded text-[10px] leading-relaxed italic text-slate-800">
                            {activeViewEod.refund_reason}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Expenses, Shortages & Notes */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Expenses & Tips
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Cash Expenses:</span>
                        <span className="font-semibold text-rose-700">£{(activeViewEod.expense_amount ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Card Expenses:</span>
                        <span className="font-semibold text-rose-700">£{(activeViewEod.card_expense ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Cash Tip Exp:</span>
                        <span className="font-semibold text-rose-700">£{(activeViewEod.cash_tip_expense ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Sheet Completed?</span>
                        <span className={`font-semibold ${activeViewEod.expense_sheet_completed ? "text-emerald-600" : "text-rose-600"}`}>
                          {activeViewEod.expense_sheet_completed ? "Yes — Signed" : "No"}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Card / Cash Tips:</span>
                        <span className="font-semibold text-amber-700">£{(activeViewEod.tip_card ?? 0).toFixed(2)} / £{(activeViewEod.tip_cash ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Other Cash / Reason:</span>
                        <span className="font-semibold" title={activeViewEod.other_cash_reason}>
                          £{(activeViewEod.other_cash_in_bag ?? 0).toFixed(2)} {activeViewEod.other_cash_reason ? `(${activeViewEod.other_cash_reason})` : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1 mb-2">
                      Till Shortages & Notes
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Till Shortage (EOD):</span>
                        <span className="font-semibold text-rose-700">£{(activeViewEod.other_loss ?? 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b">
                        <span className="text-muted-foreground">Any Other Loss:</span>
                        <span className="font-semibold text-rose-700">£{(activeViewEod.any_other_loss ?? 0).toFixed(2)}</span>
                      </div>
                      {activeViewEod.loss_reason && (
                        <div className="py-1">
                          <span className="text-muted-foreground text-[10px]">Loss Reason:</span>
                          <span className="block mt-0.5 bg-muted px-2 py-1 rounded text-[10px] leading-relaxed italic text-slate-800">
                            {activeViewEod.loss_reason}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between py-1 border-b text-muted-foreground/80">
                        <span>Ranna / Finance Week:</span>
                        <span>{activeViewEod.ranna_week || "—"} / {activeViewEod.finance_week || "—"}</span>
                      </div>
                      {activeViewEod.other_info && (
                        <div className="py-1">
                          <span className="text-muted-foreground text-[10px]">General Notes:</span>
                          <span className="block mt-0.5 bg-muted px-2 py-1 rounded text-[10px] leading-relaxed text-slate-800">
                            {activeViewEod.other_info}
                          </span>
                        </div>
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
