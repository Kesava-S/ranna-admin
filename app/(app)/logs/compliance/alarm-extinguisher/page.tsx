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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { todayISO } from "@/lib/utils"

const alarmSchema = z.object({ date: z.string().min(1), type: z.string().min(1), tested_by: z.string().min(2), result: z.string().min(1) })
const extSchema   = z.object({ date: z.string().min(1), location: z.string().min(2), tampered: z.string().min(1), condition: z.string().min(2), initials: z.string().min(1) })

export default function AlarmExtinguisherPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [subA, setSubA] = useState(false)
  const [subE, setSubE] = useState(false)

  const alarmForm  = useForm<z.infer<typeof alarmSchema>>({ resolver: zodResolver(alarmSchema), defaultValues: { date: todayISO() } })
  const extForm    = useForm<z.infer<typeof extSchema>>({ resolver: zodResolver(extSchema), defaultValues: { date: todayISO() } })

  const onAlarm = alarmForm.handleSubmit(async data => {
    setSubA(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Alarm Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Alarm log submitted")
    alarmForm.reset({ date: todayISO() }); setSubA(false)
  })

  const onExt = extForm.handleSubmit(async data => {
    setSubE(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Extinguisher Check", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Extinguisher check submitted")
    extForm.reset({ date: todayISO() }); setSubE(false)
  })

  return (
    <div>
      <PageHeader title="Alarm & Extinguisher Logs" description="C.A — Compliance Logs" />
      <Tabs defaultValue="alarm">
        <TabsList className="mb-4">
          <TabsTrigger value="alarm">Alarm Test Log</TabsTrigger>
          <TabsTrigger value="ext">Extinguisher Check</TabsTrigger>
        </TabsList>
        <TabsContent value="alarm">
          <LogFormWrapper title="Alarm Test" formType="Alarm Log" onSubmit={() => onAlarm()} submitting={subA}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...alarmForm.register("date")} /></div>
              <div className="space-y-1">
                <Label>Alarm Type</Label>
                <Select onValueChange={v => alarmForm.setValue("type", v)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent><SelectItem value="Smoke">Smoke</SelectItem><SelectItem value="Heat">Heat</SelectItem><SelectItem value="Manual Call Point">Manual Call Point</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Tested By</Label><Input {...alarmForm.register("tested_by")} /></div>
              <div className="space-y-1">
                <Label>Result</Label>
                <Select onValueChange={v => alarmForm.setValue("result", v)}>
                  <SelectTrigger><SelectValue placeholder="Pass / Fail" /></SelectTrigger>
                  <SelectContent><SelectItem value="Pass">Pass</SelectItem><SelectItem value="Fail">Fail</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </LogFormWrapper>
        </TabsContent>
        <TabsContent value="ext">
          <LogFormWrapper title="Extinguisher Check" formType="Extinguisher Check" onSubmit={() => onExt()} submitting={subE}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...extForm.register("date")} /></div>
              <div className="space-y-1"><Label>Location</Label><Input {...extForm.register("location")} /></div>
              <div className="space-y-1">
                <Label>Tampered?</Label>
                <Select onValueChange={v => extForm.setValue("tampered", v)}>
                  <SelectTrigger><SelectValue placeholder="Yes / No" /></SelectTrigger>
                  <SelectContent><SelectItem value="No">No</SelectItem><SelectItem value="Yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Condition</Label><Input {...extForm.register("condition")} placeholder="e.g. Good, Damaged" /></div>
              <div className="space-y-1"><Label>Initials</Label><Input {...extForm.register("initials")} /></div>
            </div>
          </LogFormWrapper>
        </TabsContent>
      </Tabs>
    </div>
  )
}
