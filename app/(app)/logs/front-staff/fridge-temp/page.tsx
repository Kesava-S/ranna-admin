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

const schema = z.object({ date: z.string(), unit_name: z.string().min(2), am_temp: z.string().min(1), pm_temp: z.string().min(1), in_range: z.string().min(1), initials: z.string().min(1) })
type F = z.infer<typeof schema>

export default function FridgeTempPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, setValue, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Fridge/Freezer Temp Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Temperature log submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Fridge / Freezer Temp Log" description="C.B — Front Staff Logs" />
      <LogFormWrapper title="Temperature Recording" formType="Fridge/Freezer Temp Log" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Unit Name</Label><Input {...register("unit_name")} placeholder="e.g. Main Fridge, Walk-in Freezer" /></div>
          <div className="space-y-1"><Label>AM Temp (°C)</Label><Input {...register("am_temp")} placeholder="e.g. 3" /></div>
          <div className="space-y-1"><Label>PM Temp (°C)</Label><Input {...register("pm_temp")} placeholder="e.g. 4" /></div>
          <div className="space-y-1">
            <Label>Within Safe Range?</Label>
            <Select onValueChange={v => setValue("in_range", v)}>
              <SelectTrigger><SelectValue placeholder="Yes / No" /></SelectTrigger>
              <SelectContent><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No — Action Taken">No — Action Taken</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Initials</Label><Input {...register("initials")} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
