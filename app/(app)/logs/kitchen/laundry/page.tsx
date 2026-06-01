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
import { Textarea } from "@/components/ui/textarea"
import { todayISO } from "@/lib/utils"

const schema = z.object({ date: z.string(), items_sent: z.string().min(2), items_returned: z.string().optional(), supplier: z.string().min(2), notes: z.string().optional() })
type F = z.infer<typeof schema>

export default function LaundryLogPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Laundry Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Laundry log submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Laundry Log" description="C.C — Kitchen Staff Logs" />
      <LogFormWrapper title="Laundry Record" formType="Laundry Log" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Supplier / Laundry Service</Label><Input {...register("supplier")} placeholder="e.g. CleanCo" /></div>
          <div className="space-y-1 col-span-2"><Label>Items Sent</Label><Textarea {...register("items_sent")} rows={2} placeholder="e.g. 12 chef whites, 8 aprons" /></div>
          <div className="space-y-1 col-span-2"><Label>Items Returned (optional)</Label><Textarea {...register("items_returned")} rows={2} /></div>
          <div className="space-y-1 col-span-2"><Label>Notes (optional)</Label><Textarea {...register("notes")} rows={2} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
