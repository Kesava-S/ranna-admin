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

const cookSchema   = z.object({ date: z.string(), dish: z.string().min(2), target_temp: z.string().min(1), actual_temp: z.string().min(1), time: z.string().min(1), cook_name: z.string().min(2) })
const coolSchema   = z.object({ date: z.string(), dish: z.string().min(2), cooling_start: z.string().min(1), temp_90min: z.string().min(1), temp_4hr: z.string().min(1), method: z.string().min(1) })

export default function CookingCoolingPage() {
  const { addLog } = useMockData(); const { user } = useAuth()
  const [subCook, setSubCook] = useState(false); const [subCool, setSubCool] = useState(false)
  const cookForm = useForm<z.infer<typeof cookSchema>>({ resolver: zodResolver(cookSchema), defaultValues: { date: todayISO() } })
  const coolForm = useForm<z.infer<typeof coolSchema>>({ resolver: zodResolver(coolSchema), defaultValues: { date: todayISO() } })

  const onCook = cookForm.handleSubmit(async data => {
    setSubCook(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Cooking Temp Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Cooking temp log submitted"); cookForm.reset({ date: todayISO() }); setSubCook(false)
  })
  const onCool = coolForm.handleSubmit(async data => {
    setSubCool(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Cooling Method Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Cooling method log submitted"); coolForm.reset({ date: todayISO() }); setSubCool(false)
  })

  return (
    <div>
      <PageHeader title="Cooking & Cooling Temp Logs" description="C.C — Kitchen Staff Logs" />
      <Tabs defaultValue="cooking">
        <TabsList className="mb-4">
          <TabsTrigger value="cooking">Cooking Temp</TabsTrigger>
          <TabsTrigger value="cooling">Cooling Method</TabsTrigger>
        </TabsList>
        <TabsContent value="cooking">
          <LogFormWrapper title="Cooking Temperature Log" formType="Cooking Temp Log" onSubmit={() => onCook()} submitting={subCook}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...cookForm.register("date")} /></div>
              <div className="space-y-1"><Label>Dish Name</Label><Input {...cookForm.register("dish")} /></div>
              <div className="space-y-1"><Label>Target Temp (°C)</Label><Input {...cookForm.register("target_temp")} placeholder="e.g. 75" /></div>
              <div className="space-y-1"><Label>Actual Temp (°C)</Label><Input {...cookForm.register("actual_temp")} /></div>
              <div className="space-y-1"><Label>Time</Label><Input type="time" {...cookForm.register("time")} /></div>
              <div className="space-y-1"><Label>Cook Name</Label><Input {...cookForm.register("cook_name")} /></div>
            </div>
          </LogFormWrapper>
        </TabsContent>
        <TabsContent value="cooling">
          <LogFormWrapper title="Cooling Method Log" formType="Cooling Method Log" onSubmit={() => onCool()} submitting={subCool}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...coolForm.register("date")} /></div>
              <div className="space-y-1"><Label>Dish Name</Label><Input {...coolForm.register("dish")} /></div>
              <div className="space-y-1"><Label>Cooling Start Time</Label><Input type="time" {...coolForm.register("cooling_start")} /></div>
              <div className="space-y-1"><Label>Temp at 90 mins (°C)</Label><Input {...coolForm.register("temp_90min")} /></div>
              <div className="space-y-1"><Label>Temp at 4 hrs (°C)</Label><Input {...coolForm.register("temp_4hr")} /></div>
              <div className="space-y-1">
                <Label>Cooling Method</Label>
                <Select onValueChange={v => coolForm.setValue("method", v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent><SelectItem value="Blast chiller">Blast chiller</SelectItem><SelectItem value="Ice bath">Ice bath</SelectItem><SelectItem value="Shallow tray + fridge">Shallow tray + fridge</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </LogFormWrapper>
        </TabsContent>
      </Tabs>
    </div>
  )
}
