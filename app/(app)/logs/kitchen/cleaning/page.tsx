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

const schema = z.object({ date: z.string(), area: z.string().min(2), frequency: z.string().min(1), sanitiser: z.string().min(1), completed: z.string().min(1), initials: z.string().min(1) })
type F = z.infer<typeof schema>

export default function CleaningKitchenPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, setValue, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Cleaning Log (Kitchen)", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Kitchen cleaning log submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Cleaning Logs (Kitchen)" description="C.C — Kitchen Staff Logs" />
      <LogFormWrapper title="Kitchen Cleaning Log" formType="Cleaning Log (Kitchen)" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Area Cleaned</Label><Input {...register("area")} placeholder="e.g. Grill station, Fryers" /></div>
          <div className="space-y-1"><Label>Frequency</Label><Select onValueChange={v => setValue("frequency", v)}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="Daily">Daily</SelectItem><SelectItem value="Weekly">Weekly</SelectItem><SelectItem value="Monthly">Monthly</SelectItem></SelectContent></Select></div>
          <div className="space-y-1"><Label>Sanitiser Used</Label><Input {...register("sanitiser")} placeholder="e.g. Chemipro" /></div>
          <div className="space-y-1"><Label>Completed?</Label><Select onValueChange={v => setValue("completed", v)}><SelectTrigger><SelectValue placeholder="Yes / No" /></SelectTrigger><SelectContent><SelectItem value="Yes">Yes</SelectItem><SelectItem value="Partially">Partially</SelectItem></SelectContent></Select></div>
          <div className="space-y-1"><Label>Initials</Label><Input {...register("initials")} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
