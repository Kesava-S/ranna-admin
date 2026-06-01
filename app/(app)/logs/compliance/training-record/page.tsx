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
import { todayISO } from "@/lib/utils"

const schema = z.object({ date: z.string().min(1), staff_name: z.string().min(2), training: z.string().min(2), completed_by: z.string().min(2) })
type F = z.infer<typeof schema>

export default function TrainingRecordPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Training Record Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Training record submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Training Record Log" description="C.A — Compliance Logs" />
      <LogFormWrapper title="Log a Training Session" formType="Training Record Log" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Staff Name</Label><Input {...register("staff_name")} /></div>
          <div className="space-y-1 col-span-2"><Label>Training Completed</Label><Input {...register("training")} placeholder="e.g. Food Safety Level 2" /></div>
          <div className="space-y-1"><Label>Completed By (Trainer)</Label><Input {...register("completed_by")} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
