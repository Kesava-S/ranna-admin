"use client"

import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { LogFormWrapper } from "@/components/forms/LogFormWrapper"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { todayISO } from "@/lib/utils"

const OPENING_TASKS = ["Fridges at correct temp", "Hot holding equipment working", "Staff informed of allergen updates", "Personal hygiene checked", "Cleaning equipment ready", "Date labels in place"]
const CLOSING_TASKS = ["All food stored correctly", "Fridge temps recorded", "Cleaning completed", "Waste disposed", "Equipment switched off", "Cash secured"]

const schema = z.object({ date: z.string(), type: z.string(), signed_by: z.string().min(2), tasks: z.array(z.string()) })
type F = z.infer<typeof schema>

function TaskChecklist({ tasks, value, onChange }: { tasks: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {tasks.map(task => (
        <div key={task} className="flex items-center gap-2">
          <Checkbox
            checked={value.includes(task)}
            onCheckedChange={checked => onChange(checked ? [...value, task] : value.filter(t => t !== task))}
          />
          <span className="text-sm">{task}</span>
        </div>
      ))}
    </div>
  )
}

function SFBBForm({ type }: { type: "Opening" | "Closing" }) {
  const { addLog } = useMockData(); const { user } = useAuth(); const [sub, setSub] = useState(false)
  const tasks = type === "Opening" ? OPENING_TASKS : CLOSING_TASKS
  const { register, handleSubmit, control, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: todayISO(), type, tasks: [], signed_by: user?.name ?? "" } })
  const onSubmit = handleSubmit(async data => {
    setSub(true); await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "SFBB Opening/Closing", submitted_by: data.signed_by, date: data.date, data })
    toast.success(`SFBB ${type} checklist submitted`); reset({ date: todayISO(), type, tasks: [], signed_by: user?.name ?? "" }); setSub(false)
  })
  return (
    <LogFormWrapper title={`SFBB ${type} Checklist`} formType="SFBB Opening/Closing" onSubmit={() => onSubmit()} submitting={sub}>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="space-y-1"><Label>Date</Label><Input type="date" {...register("date")} /></div>
        <div className="space-y-1"><Label>Signed By</Label><Input {...register("signed_by")} /></div>
      </div>
      <div className="space-y-1">
        <Label className="text-sm font-medium">{type} Tasks</Label>
        <div className="mt-2 p-3 border rounded-lg bg-muted/20">
          <Controller name="tasks" control={control} render={({ field }) => (
            <TaskChecklist tasks={tasks} value={field.value} onChange={field.onChange} />
          )} />
        </div>
      </div>
    </LogFormWrapper>
  )
}

export default function SFBBPage() {
  return (
    <div>
      <PageHeader title="SFBB Logs" description="C.B — Front Staff Logs" />
      <Tabs defaultValue="opening">
        <TabsList className="mb-4">
          <TabsTrigger value="opening">Opening Checklist</TabsTrigger>
          <TabsTrigger value="closing">Closing Checklist</TabsTrigger>
        </TabsList>
        <TabsContent value="opening"><SFBBForm type="Opening" /></TabsContent>
        <TabsContent value="closing"><SFBBForm type="Closing" /></TabsContent>
      </Tabs>
    </div>
  )
}
