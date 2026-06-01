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
import { Textarea } from "@/components/ui/textarea"
import { todayISO } from "@/lib/utils"

const schema = z.object({ date: z.string(), supplier: z.string().min(2), items_delivered: z.string().min(2), temp_on_arrival: z.string().min(1), condition: z.string().min(1), signed_by: z.string().min(2) })
type F = z.infer<typeof schema>

export default function DeliveryChecklistPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, setValue, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO(), signed_by: user?.name ?? "" } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Delivery Checklist", submitted_by: data.signed_by, date: data.date, data })
    toast.success("Delivery checklist submitted"); reset({ date: todayISO(), signed_by: user?.name ?? "" }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Delivery Checklist" description="C.C — Kitchen Staff Logs" />
      <LogFormWrapper title="Incoming Delivery" formType="Delivery Checklist" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Supplier</Label><Input {...register("supplier")} /></div>
          <div className="space-y-1 col-span-2"><Label>Items Delivered</Label><Textarea {...register("items_delivered")} rows={2} placeholder="e.g. Chicken 20kg, Salad 5kg" /></div>
          <div className="space-y-1"><Label>Temp on Arrival (°C)</Label><Input {...register("temp_on_arrival")} /></div>
          <div className="space-y-1"><Label>Condition</Label><Select onValueChange={v => setValue("condition", v)}><SelectTrigger><SelectValue placeholder="Accept / Reject" /></SelectTrigger><SelectContent><SelectItem value="Good — Accepted">Good — Accepted</SelectItem><SelectItem value="Partial — Some Rejected">Partial — Some Rejected</SelectItem><SelectItem value="Rejected">Rejected</SelectItem></SelectContent></Select></div>
          <div className="space-y-1"><Label>Signed By</Label><Input {...register("signed_by")} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
