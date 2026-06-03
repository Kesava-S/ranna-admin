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
import { cn, todayISO } from "@/lib/utils"

const CA10_PROCEDURE = [
  "Listen carefully to the customer and remain calm and professional.",
  "Apologise sincerely, regardless of fault.",
  "Record full details of the complaint.",
  "Take immediate action where possible.",
  "Escalate serious issues to Head Office.",
  "Follow up with the customer if required.",
  "Record outcome and preventative action.",
  "Send the outcome to marketing@ranna.co.uk or group WhatsApp message.",
]

const schema = z.object({
  date:             z.string().min(1, "Required"),
  customer_name:    z.string().optional(),
  contact_details:  z.string().optional(),
  order_number:     z.string().optional(),
  nature:           z.string().min(2, "Required"),
  details:          z.string().min(5, "Required"),
  immediate_action: z.string().min(2, "Required"),
  escalated:        z.string().min(1, "Required"),
  resolution:       z.string().optional(),
  compensation:     z.string().optional(),
  followup:         z.string().optional(),
  manager_name:     z.string().min(2, "Required"),
})
type F = z.infer<typeof schema>

export default function CustomerComplaintPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })

  const escalated = watch("escalated")

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Customer Complaint Record", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Customer complaint record submitted")
    reset({ date: todayISO() })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Customer Complaint" description="Compliance Logs" />

      <div className="mb-4 border border-slate-200 rounded-lg bg-slate-50 px-4 py-3">
        <p className="text-xs font-semibold text-slate-700 mb-2">Customer Complaint Handling Procedure</p>
        <ol className="text-xs text-slate-600 space-y-0.5 list-decimal pl-4">
          {CA10_PROCEDURE.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </div>

      <LogFormWrapper title="Customer Complaint Record" formType="Customer Complaint Record" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Date of Complaint</Label>
            <Input type="date" {...register("date")} />
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Customer Name <span className="text-gray-400 font-normal">(optional)</span></Label>
            <Input {...register("customer_name")} />
          </div>
          <div className="space-y-1">
            <Label>Contact Details</Label>
            <Input placeholder="Phone or email" {...register("contact_details")} />
          </div>
          <div className="space-y-1">
            <Label>Order Number <span className="text-gray-400 font-normal">(if applicable)</span></Label>
            <Input {...register("order_number")} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Nature of Complaint</Label>
            <Input placeholder="e.g. Food quality, delivery, staff behaviour" {...register("nature")} />
            {errors.nature && <p className="text-xs text-destructive">{errors.nature.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Details of Incident</Label>
            <Textarea rows={3} placeholder="Describe what happened in detail…" {...register("details")} />
            {errors.details && <p className="text-xs text-destructive">{errors.details.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Immediate Action Taken</Label>
            <Textarea rows={2} {...register("immediate_action")} />
            {errors.immediate_action && <p className="text-xs text-destructive">{errors.immediate_action.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Escalated to Head Office?</Label>
            <div className="flex gap-4 pt-1">
              {["Yes", "No"].map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={escalated === opt} onChange={() => setValue("escalated", opt)} className="accent-emerald-600" />
                  <span className={cn("text-sm font-medium", opt === "Yes" ? "text-emerald-700" : "text-slate-600")}>{opt}</span>
                </label>
              ))}
            </div>
            {errors.escalated && <p className="text-xs text-destructive">{errors.escalated.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Complaint Resolution Outcome</Label>
            <Textarea rows={2} {...register("resolution")} />
          </div>
          <div className="space-y-1">
            <Label>Compensation Given <span className="text-gray-400 font-normal">(if any)</span></Label>
            <Input placeholder="e.g. Refund £10, free meal" {...register("compensation")} />
          </div>
          <div className="space-y-1">
            <Label>Follow-up Required</Label>
            <Input placeholder="e.g. Call customer by 05/06/2026" {...register("followup")} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Manager Name &amp; Signature</Label>
            <Input placeholder="Manager's full name" {...register("manager_name")} />
            {errors.manager_name && <p className="text-xs text-destructive">{errors.manager_name.message}</p>}
          </div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
