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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { todayISO } from "@/lib/utils"

const schema = z.object({ date: z.string().min(1), tested_by: z.string().min(2), result: z.string().min(1), notes: z.string().optional() })
type F = z.infer<typeof schema>

export default function EmergencyLightingPage() {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const { register, handleSubmit, setValue, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO() } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Emergency Lighting Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Emergency lighting log submitted"); reset({ date: todayISO() }); setSub(false)
  })
  return (
    <div>
      <PageHeader title="Emergency Lighting Log" description="C.A — Compliance Logs" />
      <LogFormWrapper title="Emergency Lighting Test" formType="Emergency Lighting Log" onSubmit={() => onSubmit()} submitting={sub}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
          <div className="space-y-1"><Label>Tested By</Label><Input {...register("tested_by")} /></div>
          <div className="space-y-1">
            <Label>Result</Label>
            <Select onValueChange={v => setValue("result", v)}>
              <SelectTrigger><SelectValue placeholder="Pass / Fail" /></SelectTrigger>
              <SelectContent><SelectItem value="Pass">Pass</SelectItem><SelectItem value="Fail">Fail</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="space-y-1 col-span-2"><Label>Notes (optional)</Label><Textarea {...register("notes")} rows={2} /></div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
