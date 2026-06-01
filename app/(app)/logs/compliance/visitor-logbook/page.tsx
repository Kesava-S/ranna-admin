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

const schema = z.object({
  date:         z.string().min(1),
  visitor_name: z.string().min(2, "Required"),
  company:      z.string().optional(),
  purpose:      z.string().min(2, "Required"),
  time_in:      z.string().min(1, "Required"),
  time_out:     z.string().optional(),
  host_name:    z.string().min(2, "Required"),
})

type FormValues = z.infer<typeof schema>

export default function VisitorLogbookPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })

  const onSubmit = handleSubmit(async (data) => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Visitor Logbook", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Visitor log submitted")
    reset({ date: todayISO() })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Visitor Logbook" description="C.A — Compliance Logs" />
      <LogFormWrapper title="Log a Visitor" formType="Visitor Logbook" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: "date" as const,         label: "Date",          type: "date" },
            { name: "visitor_name" as const,  label: "Visitor Name",  type: "text" },
            { name: "company" as const,       label: "Company",       type: "text", optional: true },
            { name: "purpose" as const,       label: "Purpose",       type: "text" },
            { name: "time_in" as const,       label: "Time In",       type: "time" },
            { name: "time_out" as const,      label: "Time Out",      type: "time", optional: true },
            { name: "host_name" as const,     label: "Host Name",     type: "text" },
          ].map(f => (
            <div key={f.name} className="space-y-1">
              <Label>{f.label}{f.optional ? <span className="text-muted-foreground"> (optional)</span> : ""}</Label>
              <Input type={f.type} {...register(f.name)} />
              {errors[f.name] && <p className="text-xs text-destructive">{errors[f.name]?.message}</p>}
            </div>
          ))}
        </div>
      </LogFormWrapper>
    </div>
  )
}
