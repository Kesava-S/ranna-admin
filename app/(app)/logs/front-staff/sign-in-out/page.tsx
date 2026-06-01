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

const schema = z.object({ date: z.string(), staff_name: z.string().min(2), role: z.string().min(2), time_in: z.string().min(1), time_out: z.string().optional() })
type F = z.infer<typeof schema>

export default function SignInOutPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Staff Sign In/Out", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Sign in/out log submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Staff Rota & Sign In/Out" description="C.B — Front Staff Logs" />
      <LogFormWrapper title="Staff Sign In / Out" formType="Staff Sign In/Out" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Staff Name</Label><Input {...register("staff_name")} /></div>
          <div className="space-y-1"><Label>Role</Label><Input {...register("role")} placeholder="e.g. Chef, FOH" /></div>
          <div className="space-y-1"><Label>Time In</Label><Input type="time" {...register("time_in")} /></div>
          <div className="space-y-1"><Label>Time Out (optional)</Label><Input type="time" {...register("time_out")} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
