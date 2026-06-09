"use client"

import { useState, useEffect } from "react"
import { useFinanceEod } from "@/hooks/useFinanceEod"
import { useAuth, normalizeBranch } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { createClient } from "@/lib/supabase/client"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Textarea } from "@/components/ui/textarea"
import { Save, Store, Calendar as CalendarIcon, User, RefreshCw, Calculator, Trash2, Eye } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export default function EodReportPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, submitReport, deleteReport, updateReportStatus } = useFinanceEod()

  const [activeTab, setActiveTab] = useState("submit")
  const [submitting, setSubmitting] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<string>("")
  const [selectedReportForView, setSelectedReportForView] = useState<any>(null)

  // Form State
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0])
  const [orderRef, setOrderRef] = useState("")
  
  const [rannaCash, setRannaCash] = useState<number | "">("")
  const [rannaCard, setRannaCard] = useState<number | "">("")
  const [onlineCard, setOnlineCard] = useState<number | "">("")
  const [onlineCash, setOnlineCash] = useState<number | "">("")
  const [justEatCard, setJustEatCard] = useState<number | "">("")
  const [justEatCash, setJustEatCash] = useState<number | "">("")
  const [uber, setUber] = useState<number | "">("")
  const [uberRannaDeli, setUberRannaDeli] = useState<number | "">("")
  const [deliveroo, setDeliveroo] = useState<number | "">("")
  
  const [expenseAmount, setExpenseAmount] = useState<number | "">("")
  const [expenseReason, setExpenseReason] = useState("")
  const [otherLoss, setOtherLoss] = useState<number | "">("")
  
  const [totalCashInBag, setTotalCashInBag] = useState<number | "">("")
  const [totalCashInTill, setTotalCashInTill] = useState<number | "">("")
  const [otherInfo, setOtherInfo] = useState("")

  // New Form Fields
  const [tipCard, setTipCard] = useState<number | "">("")
  const [tipCash, setTipCash] = useState<number | "">("")
  const [justEatDelivery, setJustEatDelivery] = useState<number | "">("")
  const [uberDelivery, setUberDelivery] = useState<number | "">("")
  
  const [totalRannaStoreOrders, setTotalRannaStoreOrders] = useState<number | "">("")
  const [totalRannaOnlineOrders, setTotalRannaOnlineOrders] = useState<number | "">("")
  const [totalJeOrders, setTotalJeOrders] = useState<number | "">("")
  const [totalUberOrders, setTotalUberOrders] = useState<number | "">("")
  const [totalDeliverooOrders, setTotalDeliverooOrders] = useState<number | "">("")
  
  const [otherCashInBag, setOtherCashInBag] = useState<number | "">("")
  const [otherCashReason, setOtherCashReason] = useState("")
  
  const [discount, setDiscount] = useState<number | "">("")
  const [loyaltyDiscount, setLoyaltyDiscount] = useState<number | "">("")
  const [collectionDiscount, setCollectionDiscount] = useState<number | "">("")
  const [pointersDiscount, setPointersDiscount] = useState<number | "">("")
  const [voucherDiscount, setVoucherDiscount] = useState<number | "">("")
  const [charity, setCharity] = useState<number | "">("")
  const [staffDiscount, setStaffDiscount] = useState<number | "">("")
  
  const [totalRefund, setTotalRefund] = useState<number | "">("")
  const [totalRefundCount, setTotalRefundCount] = useState<number | "">("")
  const [refundReason, setRefundReason] = useState("")
  
  const [cardExpense, setCardExpense] = useState<number | "">("")
  const [cashTipExpense, setCashTipExpense] = useState<number | "">("")
  const [expenseSheetCompleted, setExpenseSheetCompleted] = useState<boolean>(false)
  const [anyOtherLoss, setAnyOtherLoss] = useState<number | "">("")
  const [lossReason, setLossReason] = useState("")

  useEffect(() => {
    if (!user) return

    if (user.role !== 'admin') {
      if (user.branch) {
        // Primary: branch resolved by useAuth
        setSelectedBranch(user.branch)
      } else {
        // Fallback 1: branch stored in localStorage by useAuth
        try {
          const stored = localStorage.getItem('ranna_user')
          if (stored) {
            const parsed = JSON.parse(stored)
            const localBranch = normalizeBranch(parsed.branch || null)
            if (localBranch) {
              setSelectedBranch(localBranch)
              return
            }
          }
        } catch {}

        // Fallback 2: fetch directly from Supabase profiles table
        const fetchBranchFromDB = async () => {
          const supabase = createClient()
          const { data: profile } = await supabase
            .from('profiles')
            .select('branch')
            .eq('user_id', user.user_id)
            .single()
          const resolved = normalizeBranch(profile?.branch || null)
          if (resolved) setSelectedBranch(resolved)
        }
        fetchBranchFromDB()
      }
    } else if (branches.length > 0 && !selectedBranch) {
      setSelectedBranch(branches[0].name)
    }
  }, [user?.user_id, user?.role, user?.branch, branches])

  useEffect(() => {
    if (activeTab === 'history') {
      fetchData(user?.role !== 'admin' ? user?.branch || undefined : undefined)
    }
  }, [activeTab, fetchData, user])

  // Helper to calculate weeks
  const getWeeksFromDate = (dateStr: string) => {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return { rannaWeek: "", financeWeek: "" }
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

  // Calculated Total Sale (Gross Actual Sale)
  const calculatedTotalSale = [
    rannaCash, rannaCard, onlineCard, onlineCash, 
    justEatCard, justEatCash, justEatDelivery,
    uber, uberRannaDeli, uberDelivery,
    deliveroo, otherCashInBag, tipCard, tipCash
  ].reduce((acc: number, val) => acc + (typeof val === 'number' ? val : 0), 0)

  // Live Reconciliation Calculations
  const totalCashSales = 
    (Number(rannaCash) || 0) + 
    (Number(onlineCash) || 0) + 
    (Number(justEatCash) || 0) +
    (Number(otherCashInBag) || 0) +
    (Number(tipCash) || 0)

  const totalExpenses = 
    (Number(expenseAmount) || 0) + 
    (Number(otherLoss) || 0) +
    (Number(cashTipExpense) || 0) +
    (Number(anyOtherLoss) || 0)

  const expectedCashInHand = totalCashSales - totalExpenses
  const actualCashEntered = (Number(totalCashInBag) || 0) + (Number(totalCashInTill) || 0)
  const cashVariance = actualCashEntered - expectedCashInHand

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBranch) return alert("Please select a branch")

    // Validation for Tally Check
    if (cashVariance !== 0) {
      const confirmSubmit = confirm(
        `EOD Report discrepancy detected!\n\n` +
        `Expected Cash: £${expectedCashInHand.toFixed(2)}\n` +
        `Actual Cash: £${actualCashEntered.toFixed(2)}\n` +
        `Discrepancy (Variance): £${cashVariance.toFixed(2)} (${cashVariance < 0 ? 'Shortage' : 'Surplus'})\n\n` +
        `Are you sure you want to submit this report with a mismatch?`
      )
      if (!confirmSubmit) return
    }

    setSubmitting(true)
    const { rannaWeek, financeWeek } = getWeeksFromDate(reportDate)

    try {
      await submitReport({
        branch: selectedBranch,
        report_date: reportDate,
        order_reference: orderRef,
        ranna_cash: Number(rannaCash) || 0,
        ranna_card: Number(rannaCard) || 0,
        online_card: Number(onlineCard) || 0,
        online_cash: Number(onlineCash) || 0,
        just_eat_card: Number(justEatCard) || 0,
        just_eat_cash: Number(justEatCash) || 0,
        uber: Number(uber) || 0,
        uber_ranna_deli: Number(uberRannaDeli) || 0,
        deliveroo: Number(deliveroo) || 0,
        expense_amount: Number(expenseAmount) || 0,
        expense_reason: expenseReason,
        other_loss: Number(otherLoss) || 0,
        total_sale: calculatedTotalSale,
        total_cash_in_bag: Number(totalCashInBag) || 0,
        total_cash_in_till: Number(totalCashInTill) || 0,
        variance: cashVariance,
        status: 'Pending Review',
        other_info: otherInfo,
        submitted_by: user?.name || "Unknown",
        
        // New Fields mapping
        tip_card: Number(tipCard) || 0,
        tip_cash: Number(tipCash) || 0,
        just_eat_delivery: Number(justEatDelivery) || 0,
        uber_delivery: Number(uberDelivery) || 0,
        total_ranna_store_orders: Number(totalRannaStoreOrders) || 0,
        total_ranna_online_orders: Number(totalRannaOnlineOrders) || 0,
        total_je_orders: Number(totalJeOrders) || 0,
        total_uber_orders: Number(totalUberOrders) || 0,
        total_deliveroo_orders: Number(totalDeliverooOrders) || 0,
        other_cash_in_bag: Number(otherCashInBag) || 0,
        other_cash_reason: otherCashReason,
        discount: Number(discount) || 0,
        loyalty_discount: Number(loyaltyDiscount) || 0,
        collection_discount: Number(collectionDiscount) || 0,
        pointers_discount: Number(pointersDiscount) || 0,
        voucher_discount: Number(voucherDiscount) || 0,
        charity: Number(charity) || 0,
        staff_discount: Number(staffDiscount) || 0,
        total_refund: Number(totalRefund) || 0,
        total_refund_count: Number(totalRefundCount) || 0,
        refund_reason: refundReason,
        card_expense: Number(cardExpense) || 0,
        cash_tip_expense: Number(cashTipExpense) || 0,
        expense_sheet_completed: expenseSheetCompleted,
        any_other_loss: Number(anyOtherLoss) || 0,
        loss_reason: lossReason,
        ranna_week: rannaWeek,
        finance_week: financeWeek
      })
      alert("EOD Report submitted successfully!")
      setActiveTab("history")
      resetForm()
    } catch (err: any) {
      alert("Failed to submit report: " + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setOrderRef("")
    setRannaCash("")
    setRannaCard("")
    setOnlineCard("")
    setOnlineCash("")
    setJustEatCard("")
    setJustEatCash("")
    setUber("")
    setUberRannaDeli("")
    setDeliveroo("")
    setExpenseAmount("")
    setExpenseReason("")
    setOtherLoss("")
    setTotalCashInBag("")
    setTotalCashInTill("")
    setOtherInfo("")

    // Reset new fields
    setTipCard("")
    setTipCash("")
    setJustEatDelivery("")
    setUberDelivery("")
    setTotalRannaStoreOrders("")
    setTotalRannaOnlineOrders("")
    setTotalJeOrders("")
    setTotalUberOrders("")
    setTotalDeliverooOrders("")
    setOtherCashInBag("")
    setOtherCashReason("")
    setDiscount("")
    setLoyaltyDiscount("")
    setCollectionDiscount("")
    setPointersDiscount("")
    setVoucherDiscount("")
    setCharity("")
    setStaffDiscount("")
    setTotalRefund("")
    setTotalRefundCount("")
    setRefundReason("")
    setCardExpense("")
    setCashTipExpense("")
    setExpenseSheetCompleted(false)
    setAnyOtherLoss("")
    setLossReason("")
  }

  // Branch Specific Field Toggles
  const showUberDeli = selectedBranch.toLowerCase().includes("old kent") || selectedBranch.includes("Dalston") || selectedBranch.includes("BOW")
  const showDeliveroo = !selectedBranch.toLowerCase().includes("lounge")
  const showJustEat = !selectedBranch.toLowerCase().includes("lounge")

  return (
    <div className="space-y-6">
      <PageHeader 
        title="End of Day Report (EOD)" 
        description="Submit and review daily financial totals and cash reconciliation." 
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="submit">Submit Report</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="submit" className="mt-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Left Columns: Core Inputs */}
              <div className="xl:col-span-2 space-y-6">
                {/* 1. Shift Details */}
                <Card>
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CalendarIcon className="h-5 w-5 text-primary" /> Shift Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label>Store / Branch *</Label>
                        {user?.role === 'admin' ? (
                          <Select value={selectedBranch} onValueChange={setSelectedBranch} required>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Branch" />
                            </SelectTrigger>
                            <SelectContent>
                              {branches.map(b => (
                                <SelectItem key={b.name} value={b.name}>{b.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input value={selectedBranch} disabled />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Date *</Label>
                        <Input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Order / Shift Ref</Label>
                        <Input value={orderRef} onChange={e => setOrderRef(e.target.value)} placeholder="e.g. Day Shift" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 2. Income Sources */}
                <Card>
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Store className="h-5 w-5 text-primary" /> Income Sources (£)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>Ranna Cash</Label>
                        <Input type="number" step="0.01" value={rannaCash} onChange={e => setRannaCash(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Ranna Card</Label>
                        <Input type="number" step="0.01" value={rannaCard} onChange={e => setRannaCard(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Online Cash</Label>
                        <Input type="number" step="0.01" value={onlineCash} onChange={e => setOnlineCash(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Online Card</Label>
                        <Input type="number" step="0.01" value={onlineCard} onChange={e => setOnlineCard(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>

                    <div className="pt-4 border-t grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      {showJustEat && (
                        <>
                          <div className="space-y-2">
                            <Label>Just Eat Cash</Label>
                            <Input type="number" step="0.01" value={justEatCash} onChange={e => setJustEatCash(e.target.value ? Number(e.target.value) : "")} />
                          </div>
                          <div className="space-y-2">
                            <Label>Just Eat Card</Label>
                            <Input type="number" step="0.01" value={justEatCard} onChange={e => setJustEatCard(e.target.value ? Number(e.target.value) : "")} />
                          </div>
                          <div className="space-y-2">
                            <Label>Just Eat Delivery</Label>
                            <Input type="number" step="0.01" value={justEatDelivery} onChange={e => setJustEatDelivery(e.target.value ? Number(e.target.value) : "")} />
                          </div>
                        </>
                      )}
                      <div className="space-y-2">
                        <Label>Uber Eats Sales</Label>
                        <Input type="number" step="0.01" value={uber} onChange={e => setUber(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      {showUberDeli && (
                        <div className="space-y-2">
                          <Label>Uber Ranna Deli</Label>
                          <Input type="number" step="0.01" value={uberRannaDeli} onChange={e => setUberRannaDeli(e.target.value ? Number(e.target.value) : "")} />
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label>Uber Delivery</Label>
                        <Input type="number" step="0.01" value={uberDelivery} onChange={e => setUberDelivery(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      {showDeliveroo && (
                        <div className="space-y-2">
                          <Label>Deliveroo</Label>
                          <Input type="number" step="0.01" value={deliveroo} onChange={e => setDeliveroo(e.target.value ? Number(e.target.value) : "")} />
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>TIP Card</Label>
                        <Input type="number" step="0.01" value={tipCard} onChange={e => setTipCard(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>TIP Cash</Label>
                        <Input type="number" step="0.01" value={tipCash} onChange={e => setTipCash(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Other Cash in Bag</Label>
                        <Input type="number" step="0.01" value={otherCashInBag} onChange={e => setOtherCashInBag(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Other Cash Reason</Label>
                        <Input value={otherCashReason} onChange={e => setOtherCashReason(e.target.value)} placeholder="Reason for other cash" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 3. Orders Counts */}
                <Card>
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Store className="h-5 w-5 text-primary" /> Shift Order Counts (Counts)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                      <div className="space-y-2">
                        <Label>Ranna Store</Label>
                        <Input type="number" value={totalRannaStoreOrders} onChange={e => setTotalRannaStoreOrders(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Ranna Online</Label>
                        <Input type="number" value={totalRannaOnlineOrders} onChange={e => setTotalRannaOnlineOrders(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Just Eat</Label>
                        <Input type="number" value={totalJeOrders} onChange={e => setTotalJeOrders(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Uber Eats</Label>
                        <Input type="number" value={totalUberOrders} onChange={e => setTotalUberOrders(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Deliveroo</Label>
                        <Input type="number" value={totalDeliverooOrders} onChange={e => setTotalDeliverooOrders(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 4. Discounts Section */}
                <Card>
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <CardTitle className="text-lg">Discounts Logged (£)</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>General Discount</Label>
                        <Input type="number" step="0.01" value={discount} onChange={e => setDiscount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Loyalty Discount</Label>
                        <Input type="number" step="0.01" value={loyaltyDiscount} onChange={e => setLoyaltyDiscount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Collection Discount</Label>
                        <Input type="number" step="0.01" value={collectionDiscount} onChange={e => setCollectionDiscount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Pointers Discount</Label>
                        <Input type="number" step="0.01" value={pointersDiscount} onChange={e => setPointersDiscount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Voucher Discount</Label>
                        <Input type="number" step="0.01" value={voucherDiscount} onChange={e => setVoucherDiscount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Charity</Label>
                        <Input type="number" step="0.01" value={charity} onChange={e => setCharity(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Staff Discount</Label>
                        <Input type="number" step="0.01" value={staffDiscount} onChange={e => setStaffDiscount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 5. Refunds Section */}
                <Card>
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <CardTitle className="text-lg">Refunds & Order Cancellations</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Total Refund (£)</Label>
                        <Input type="number" step="0.01" value={totalRefund} onChange={e => setTotalRefund(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Refund/Cancel Order Count</Label>
                        <Input type="number" value={totalRefundCount} onChange={e => setTotalRefundCount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Refund / Cancel Reason</Label>
                      <Input value={refundReason} onChange={e => setRefundReason(e.target.value)} placeholder="Reason for cancellation/refund" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Expenses, Totals, Actions */}
              <div className="space-y-6">
                <Card>
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <CardTitle className="text-lg">Expenses & Shortages</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Cash Expense</Label>
                        <Input type="number" step="0.01" value={expenseAmount} onChange={e => setExpenseAmount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Card Expense</Label>
                        <Input type="number" step="0.01" value={cardExpense} onChange={e => setCardExpense(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Expense Reason</Label>
                      <Input value={expenseReason} onChange={e => setExpenseReason(e.target.value)} placeholder="e.g. Milk, Supplies" />
                    </div>
                    <div className="space-y-2 pt-2 border-t">
                      <Label>Completed Expense Sheet?</Label>
                      <Select 
                        value={expenseSheetCompleted ? "yes" : "no"} 
                        onValueChange={(val) => setExpenseSheetCompleted(val === "yes")}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes — Completed & Signed</SelectItem>
                          <SelectItem value="no">No — Not Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="pt-2 border-t grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Cash Tip Expense</Label>
                        <Input type="number" step="0.01" value={cashTipExpense} onChange={e => setCashTipExpense(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Other Loss (£)</Label>
                        <Input type="number" step="0.01" value={otherLoss} onChange={e => setOtherLoss(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Any Other Loss</Label>
                        <Input type="number" step="0.01" value={anyOtherLoss} onChange={e => setAnyOtherLoss(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Loss Reason</Label>
                        <Input value={lossReason} onChange={e => setLossReason(e.target.value)} placeholder="Reason for till shortage" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader className="pb-4 border-b border-primary/10">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calculator className="h-5 w-5 text-primary" /> Reconciliation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg flex justify-between items-center mb-4">
                      <span className="font-semibold">Calculated Gross Sale</span>
                      <span className="text-xl font-bold">£{calculatedTotalSale.toFixed(2)}</span>
                    </div>

                    <div className="space-y-3 p-4 bg-background rounded-lg border text-sm mb-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Cash Sales:</span>
                        <span className="font-medium">£{totalCashSales.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Cash Expenses/Losses:</span>
                        <span className="font-medium text-red-600">-£{totalExpenses.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2 font-medium">
                        <span>Expected Cash in Hand:</span>
                        <span>£{expectedCashInHand.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Actual Cash Entered:</span>
                        <span>£{actualCashEntered.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2 font-bold">
                        <span>Cash Variance:</span>
                        <span className={cashVariance === 0 ? "text-green-600" : "text-red-600"}>
                          £{cashVariance.toFixed(2)} {cashVariance === 0 ? "(Matched)" : cashVariance > 0 ? "(Surplus)" : "(Shortage)"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Total Cash In Bag *</Label>
                      <Input type="number" step="0.01" className="font-bold text-lg h-12" value={totalCashInBag} onChange={e => setTotalCashInBag(e.target.value ? Number(e.target.value) : "")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Total Cash In Till *</Label>
                      <Input type="number" step="0.01" className="font-bold text-lg h-12" value={totalCashInTill} onChange={e => setTotalCashInTill(e.target.value ? Number(e.target.value) : "")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Other Info / Income</Label>
                      <Textarea rows={2} value={otherInfo} onChange={e => setOtherInfo(e.target.value)} placeholder="Any additional notes..." />
                    </div>
                  </CardContent>
                </Card>

                <Button type="submit" className="w-full h-12 text-lg" disabled={submitting}>
                  {submitting ? <RefreshCw className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
                  Submit EOD Report
                </Button>
              </div>

            </div>
          </form>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            {loading ? (
              <div className="p-4"><TableSkeleton rows={5} columns={6} /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                    <tr>
                      <th className="px-6 py-3 font-medium">Date & Branch</th>
                      <th className="px-6 py-3 font-medium">Submitted By</th>
                      <th className="px-6 py-3 font-medium text-right">Total Sales</th>
                      <th className="px-6 py-3 font-medium text-right">Cash Bag / Till</th>
                      <th className="px-6 py-3 font-medium text-right">Expenses</th>
                      <th className="px-6 py-3 font-medium text-right">Variance</th>
                      <th className="px-6 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.map((row) => (
                      <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-medium text-foreground">{new Date(row.report_date).toLocaleDateString()}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Store className="h-3 w-3" /> {row.branch}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="flex items-center gap-1"><User className="h-3 w-3" /> {row.submitted_by}</p>
                        </td>
                        <td className="px-6 py-4 text-right font-medium">£{Number(row.total_sale).toFixed(2)}</td>
                        <td className="px-6 py-4 text-right font-medium">
                          <p className="text-green-600">Bag: £{Number(row.total_cash_in_bag).toFixed(2)}</p>
                          <p className="text-emerald-600 text-xs mt-0.5">Till: £{Number(row.total_cash_in_till).toFixed(2)}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <p className="text-red-600 font-medium">£{Number(row.expense_amount).toFixed(2)}</p>
                          {row.expense_reason && <p className="text-[10px] text-muted-foreground max-w-[100px] truncate ml-auto">{row.expense_reason}</p>}
                        </td>
                        <td className={`px-6 py-4 text-right font-bold ${
                          (row.variance || 0) === 0 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          £{Number(row.variance || 0).toFixed(2)}
                        </td>

                        <td className="px-6 py-4 text-right flex items-center justify-end gap-1.5">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setSelectedReportForView(row)}
                            className="text-xs h-7 gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </Button>
                          {user?.role === 'admin' && (
                            <Button variant="ghost" size="sm" onClick={() => {
                              if(confirm("Delete this EOD report?")) deleteReport(row.id)
                            }} className="text-red-500 hover:text-red-600 hover:bg-red-50 h-7 w-7 p-0">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {data.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                          No EOD reports found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detailed View Dialog */}
      <Dialog open={selectedReportForView !== null} onOpenChange={(open) => { if (!open) setSelectedReportForView(null) }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <Store className="h-5 w-5 text-primary" /> EOD Report Details
            </DialogTitle>
            <DialogDescription>
              Detailed shift and financial breakdown for {selectedReportForView?.branch} on {selectedReportForView && new Date(selectedReportForView.report_date).toLocaleDateString()}.
            </DialogDescription>
          </DialogHeader>

          {selectedReportForView && (
            <div className="space-y-6 pt-4">
              {/* Shift Details */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg border text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Branch</p>
                  <p className="font-semibold text-foreground">{selectedReportForView.branch}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="font-semibold text-foreground">{new Date(selectedReportForView.report_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Submitted By</p>
                  <p className="font-semibold text-foreground">{selectedReportForView.submitted_by}</p>
                </div>
              </div>

              {/* Income Sources Breakdown */}
              <div>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5 text-primary">
                  <Calculator className="h-4 w-4" /> Sales & Income
                </h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-muted/50 border-b">
                      <tr>
                        <th className="px-4 py-2 font-medium">Source</th>
                        <th className="px-4 py-2 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      <tr>
                        <td className="px-4 py-2">Ranna Cash</td>
                        <td className="px-4 py-2 text-right">£{Number(selectedReportForView.ranna_cash).toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2">Ranna Card</td>
                        <td className="px-4 py-2 text-right">£{Number(selectedReportForView.ranna_card).toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2">Online Cash</td>
                        <td className="px-4 py-2 text-right">£{Number(selectedReportForView.online_cash).toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2">Online Card</td>
                        <td className="px-4 py-2 text-right">£{Number(selectedReportForView.online_card).toFixed(2)}</td>
                      </tr>
                      {selectedReportForView.branch.toLowerCase().includes("lounge") ? null : (
                        <>
                          <tr>
                            <td className="px-4 py-2">Just Eat Cash</td>
                            <td className="px-4 py-2 text-right">£{Number(selectedReportForView.just_eat_cash).toFixed(2)}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2">Just Eat Card</td>
                            <td className="px-4 py-2 text-right">£{Number(selectedReportForView.just_eat_card).toFixed(2)}</td>
                          </tr>
                        </>
                      )}
                      <tr>
                        <td className="px-4 py-2">Uber</td>
                        <td className="px-4 py-2 text-right">£{Number(selectedReportForView.uber).toFixed(2)}</td>
                      </tr>
                      {(selectedReportForView.branch.toLowerCase().includes("old kent") || 
                        selectedReportForView.branch.toLowerCase().includes("dalston") || 
                        selectedReportForView.branch.toLowerCase().includes("bow")) && (
                        <tr>
                          <td className="px-4 py-2">Uber Ranna Deli</td>
                          <td className="px-4 py-2 text-right">£{Number(selectedReportForView.uber_ranna_deli).toFixed(2)}</td>
                        </tr>
                      )}
                      {selectedReportForView.branch.toLowerCase().includes("lounge") ? null : (
                        <tr>
                          <td className="px-4 py-2">Deliveroo</td>
                          <td className="px-4 py-2 text-right">£{Number(selectedReportForView.deliveroo).toFixed(2)}</td>
                        </tr>
                      )}
                      <tr className="bg-primary/5 font-bold border-t">
                        <td className="px-4 py-2">Total Sales</td>
                        <td className="px-4 py-2 text-right text-primary">£{Number(selectedReportForView.total_sale).toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Cash Reconciliation */}
              <div>
                <h3 className="text-sm font-semibold mb-2 text-primary">Cash Reconciliation</h3>
                <div className="border rounded-lg p-4 space-y-3 bg-primary/5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Cash Sales:</span>
                    <span className="font-semibold">
                      £{(
                        (Number(selectedReportForView.ranna_cash) || 0) + 
                        (Number(selectedReportForView.online_cash) || 0) + 
                        (Number(selectedReportForView.just_eat_cash) || 0)
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expenses/Losses:</span>
                    <span className="font-semibold text-red-600">
                      -£{(
                        (Number(selectedReportForView.expense_amount) || 0) + 
                        (Number(selectedReportForView.other_loss) || 0)
                      ).toFixed(2)}
                    </span>
                  </div>
                  {selectedReportForView.expense_reason && (
                    <div className="pl-3 border-l-2 border-muted-foreground/30 text-[11px] text-muted-foreground italic">
                      Reason: "{selectedReportForView.expense_reason}"
                    </div>
                  )}
                  <div className="flex justify-between border-t pt-2 font-semibold text-foreground">
                    <span>Expected Cash in Hand:</span>
                    <span>
                      £{(
                        ((Number(selectedReportForView.ranna_cash) || 0) + 
                         (Number(selectedReportForView.online_cash) || 0) + 
                         (Number(selectedReportForView.just_eat_cash) || 0)) - 
                        ((Number(selectedReportForView.expense_amount) || 0) + 
                         (Number(selectedReportForView.other_loss) || 0))
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-foreground">
                    <span>Actual Cash:</span>
                    <span>
                      £{(
                        (Number(selectedReportForView.total_cash_in_bag) || 0) + 
                        (Number(selectedReportForView.total_cash_in_till) || 0)
                      ).toFixed(2)} 
                      <span className="text-[10px] text-muted-foreground font-normal ml-1">
                        (Bag: £{Number(selectedReportForView.total_cash_in_bag).toFixed(2)}, Till: £{Number(selectedReportForView.total_cash_in_till).toFixed(2)})
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-bold text-sm">
                    <span>Variance:</span>
                    <span className={(selectedReportForView.variance || 0) === 0 ? "text-green-600" : "text-red-600"}>
                      £{Number(selectedReportForView.variance || 0).toFixed(2)} {(selectedReportForView.variance || 0) === 0 ? "(Matched)" : (selectedReportForView.variance || 0) > 0 ? "(Surplus)" : "(Shortage)"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Other Info / Notes */}
              {selectedReportForView.other_info && (
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase">Additional Notes</h4>
                  <div className="p-3 bg-muted rounded-lg border text-xs text-foreground whitespace-pre-wrap">
                    {selectedReportForView.other_info}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
