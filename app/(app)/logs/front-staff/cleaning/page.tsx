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

const schema = z.object({ date: z.string(), area: z.string().min(2), frequency: z.string().min(1), completed: z.string().min(1), signed_by: z.string().min(2) })
type F = z.infer<typeof schema>

export default function CleaningFrontPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, setValue, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO(), signed_by: user?.name ?? "" } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Cleaning Log (Front)", submitted_by: data.signed_by, date: data.date, data })
    toast.success("Cleaning log submitted"); reset({ date: todayISO(), signed_by: user?.name ?? "" }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Cleaning Logs (Front)" description="C.B — Front Staff Logs" />
      <LogFormWrapper title="Front of House Cleaning Log" formType="Cleaning Log (Front)" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Area Cleaned</Label><Input {...register("area")} placeholder="e.g. Front counter, Seating area" /></div>
          <div className="space-y-1"><Label>Frequency</Label><Select onValueChange={v => setValue("frequency", v)}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="Daily">Daily</SelectItem><SelectItem value="Weekly">Weekly</SelectItem><SelectItem value="Monthly">Monthly</SelectItem></SelectContent></Select></div>
          <div className="space-y-1"><Label>Completed?</Label><Select onValueChange={v => setValue("completed", v)}><SelectTrigger><SelectValue placeholder="Yes / No" /></SelectTrigger><SelectContent><SelectItem value="Yes">Yes</SelectItem><SelectItem value="Partially">Partially</SelectItem><SelectItem value="No">No</SelectItem></SelectContent></Select></div>
          <div className="space-y-1"><Label>Signed By</Label><Input {...register("signed_by")} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
