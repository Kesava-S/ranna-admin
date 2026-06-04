"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { LogFormWrapper } from "@/components/forms/LogFormWrapper"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { todayISO } from "@/lib/utils"

const BRANCHES = [
  "Ranna 1 (BOW)",
  "Ranna 2 (Dalston)",
  "Ranna 3 (Old Kent)",
  "Ranna 4 (Walthamstow)",
  "Ranna 5 (Southwoodford)",
  "Old Kent Café",
  "Old Kent Lounge",
]

const CHANNELS = [
  { key: "ranna_cash",       label: "Ranna Cash" },
  { key: "ranna_card",       label: "Ranna Card" },
  { key: "online_card",      label: "Online Card" },
  { key: "online_cash",      label: "Online Cash" },
  { key: "just_eat_card",    label: "Just Eat Card" },
  { key: "just_eat_cash",    label: "Just Eat Cash" },
  { key: "uber",             label: "Uber" },
  { key: "uber_ranna_deli",  label: "Uber Ranna Deli" },
  { key: "deliveroo",        label: "Deliveroo" },
]

const schema = z.object({
  branch: z.string({ error: "Required" }).min(1),
  date: z.string().min(1),
  cash_expenses: z.string().optional(),
  expense_reason: z.string().optional(),
  other_loss: z.string().optional(),
  other_info: z.string().optional(),
  ...Object.fromEntries(CHANNELS.flatMap(c => [
    [`${c.key}_total`, z.string().optional()],
    [`${c.key}_orders`, z.string().optional()],
  ])),
})
type F = z.infer<typeof schema>

function EodRow({ label, totalReg, ordersReg }: { label: string; totalReg: object; ordersReg: object }) {
  return (
    <tr className="hover:bg-muted/20 transition-colors">
      <td className="px-3 py-2.5 text-sm font-medium whitespace-nowrap w-44">{label}</td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-muted-foreground shrink-0">£</span>
          <Input className="h-8 text-sm" placeholder="0.00" {...(totalReg as object)} />
        </div>
      </td>
      <td className="px-3 py-2 pr-4">
        <Input className="h-8 text-sm w-24" type="number" placeholder="0" min="0" {...(ordersReg as object)} />
      </td>
    </tr>
  )
}

const SAMPLE = [
  { date: "2026-05-28", branch: "Ranna 2 (Dalston)", total_sale: "£1,840", cash_in_bag: "£420", submitted: "Aisha R." },
  { date: "2026-05-29", branch: "Ranna 1 (BOW)",     total_sale: "£2,110", cash_in_bag: "£530", submitted: "James O." },
  { date: "2026-05-30", branch: "Ranna 3 (Old Kent)", total_sale: "£1,590", cash_in_bag: "£310", submitted: "Priya S." },
]

export default function EodReportPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [branch, setBranch] = useState("")
  const { register, handleSubmit, setValue, watch, reset } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })

  const values = watch()
  const totalSale = CHANNELS.reduce((sum, c) => sum + (parseFloat((values as Record<string, string>)[`${c.key}_total`] || "0") || 0), 0)
  const cashChannels = ["ranna_cash", "online_cash", "just_eat_cash"]
  const totalCash = cashChannels.reduce((sum, k) => sum + (parseFloat((values as Record<string, string>)[`${k}_total`] || "0") || 0), 0)

  const onSubmit = async (data: F) => {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: branch || user?.branch || "Dalston", form_type: "EOD Report", submitted_by: user?.name ?? "", date: data.date, data: { ...data, total_sale: totalSale.toFixed(2), cash_in_bag: totalCash.toFixed(2) } })
    toast.success("EOD report submitted")
    reset({ date: todayISO() })
    setBranch("")
    setSub(false)
  }

  return (
    <div>
      <PageHeader title="EOD Report" description="Front Staff Logs" />
      <div className="max-w-3xl">
        <LogFormWrapper title="End of Day Report" formType="EOD Report" onSubmit={() => handleSubmit(onSubmit)()} submitting={sub}>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="space-y-1">
              <Label>Branch</Label>
              <Select value={branch} onValueChange={v => { setBranch(v); setValue("branch", v) }}>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>
                  {BRANCHES.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Date</Label>
              <Input type="date" {...register("date")} />
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm font-semibold mb-2">Revenue Channels</p>
            <div className="rounded-lg border overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs font-medium w-40">Channel</th>
                    <th className="text-left px-3 py-2 text-xs font-medium">Total (£)</th>
                    <th className="text-left px-3 py-2 text-xs font-medium">Orders (#)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {CHANNELS.map(c => (
                    <EodRow
                      key={c.key}
                      label={c.label}
                      totalReg={register(`${c.key}_total` as keyof F)}
                      ordersReg={register(`${c.key}_orders` as keyof F)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mb-4 space-y-3">
            <p className="text-sm font-semibold">Expenses</p>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Cash/Card Expenses (£)</Label>
                <Input {...register("cash_expenses")} placeholder="0.00" />
              </div>
              <div className="space-y-1">
                <Label>Expense Reason</Label>
                <Input {...register("expense_reason")} placeholder="Reason" />
              </div>
              <div className="space-y-1">
                <Label>Other Loss In £</Label>
                <Input {...register("other_loss")} placeholder="0.00" />
              </div>
            </div>
          </div>

          <div className="rounded-lg border bg-muted/20 p-4 space-y-3">
            <p className="text-sm font-semibold">Summary</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="font-semibold">Total Sale (£)</Label>
                <Input readOnly value={totalSale.toFixed(2)} className="bg-muted/50 font-semibold" />
              </div>
              <div className="space-y-1">
                <Label className="font-bold">Total Cash in Bag (£)</Label>
                <Input readOnly value={totalCash.toFixed(2)} className="bg-muted/50 font-bold" />
              </div>
              <div className="space-y-1">
                <Label>Total Cash in Till (£)</Label>
                <Input placeholder="0.00" />
              </div>
              <div className="space-y-1">
                <Label>Other Info / Income</Label>
                <Input {...register("other_info")} placeholder="Additional notes" />
              </div>
            </div>
          </div>
        </LogFormWrapper>

        <div className="mt-8">
          <h3 className="text-sm font-semibold mb-3">Recent EOD Reports</h3>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Date</th>
                  <th className="text-left px-4 py-2 font-medium">Branch</th>
                  <th className="text-left px-4 py-2 font-medium">Total Sale</th>
                  <th className="text-left px-4 py-2 font-medium">Cash in Bag</th>
                  <th className="text-left px-4 py-2 font-medium">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {SAMPLE.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    <td className="px-4 py-2">{row.date}</td>
                    <td className="px-4 py-2">{row.branch}</td>
                    <td className="px-4 py-2">{row.total_sale}</td>
                    <td className="px-4 py-2">{row.cash_in_bag}</td>
                    <td className="px-4 py-2">{row.submitted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
