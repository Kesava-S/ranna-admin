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

const schema = z.object({ date: z.string(), driver_name: z.string().min(2), start_time: z.string().min(1), end_time: z.string().min(1), orders_delivered: z.string().min(1), notes: z.string().optional() })
type F = z.infer<typeof schema>

export default function DriverTimesheetPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Driver Timesheet", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Driver timesheet submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Driver & Salary Timesheets" description="C.B — Front Staff Logs" />
      <LogFormWrapper title="Driver Timesheet" formType="Driver Timesheet" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Driver Name</Label><Input {...register("driver_name")} /></div>
          <div className="space-y-1"><Label>Start Time</Label><Input type="time" {...register("start_time")} /></div>
          <div className="space-y-1"><Label>End Time</Label><Input type="time" {...register("end_time")} /></div>
          <div className="space-y-1"><Label>Orders Delivered</Label><Input type="number" {...register("orders_delivered")} /></div>
          <div className="space-y-1 col-span-2"><Label>Notes (optional)</Label><Textarea {...register("notes")} rows={2} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
