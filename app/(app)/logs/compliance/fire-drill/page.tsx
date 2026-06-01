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

const schema = z.object({
  date:               z.string().min(1),
  participants_count: z.string().min(1, "Required"),
  duration:           z.string().min(1, "Required"),
  issues_noted:       z.string().optional(),
  manager_signoff:    z.string().min(2, "Required"),
})
type F = z.infer<typeof schema>

export default function FireDrillPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })
  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Fire Drill Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Fire drill log submitted")
    reset({ date: todayISO() })
    setSubmitting(false)
  })
  return (
    <div>
      <PageHeader title="Fire Drill Log" description="C.A — Compliance Logs" />
      <LogFormWrapper title="Record a Fire Drill" formType="Fire Drill Log" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Participants Count</Label><Input type="number" {...register("participants_count")} />{errors.participants_count && <p className="text-xs text-destructive">{errors.participants_count.message}</p>}</div>
          <div className="space-y-1"><Label>Duration (mins)</Label><Input {...register("duration")} />{errors.duration && <p className="text-xs text-destructive">{errors.duration.message}</p>}</div>
          <div className="space-y-1"><Label>Manager Sign-off</Label><Input {...register("manager_signoff")} />{errors.manager_signoff && <p className="text-xs text-destructive">{errors.manager_signoff.message}</p>}</div>
          <div className="space-y-1 col-span-2"><Label>Issues Noted (optional)</Label><Textarea {...register("issues_noted")} rows={2} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
