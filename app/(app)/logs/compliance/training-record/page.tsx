"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Info, X } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { LogFormWrapper } from "@/components/forms/LogFormWrapper"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { todayISO } from "@/lib/utils"

const ROLES = [
  "Contract Delivery Driver", "Delivery Driver", "Front Manager", "Front Staff",
  "Head Chef", "Head Cook", "Kitchen Assistant", "Second Cook", "Third Cook",
  "Tandoor Chef", "Leaflet Distributor", "HR", "Finance", "Marketing",
  "Front Volunteering", "Kitchen Volunteering", "Owner",
]

function InstructionsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0">
          <h2 className="font-semibold text-base text-gray-900">Staff Training Log Info</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 text-sm text-gray-700 space-y-4 leading-relaxed">
          <p>
            This log records all training undertaken by individuals working at Ranna. Specific training programmes
            are designed for each role within Ranna.
          </p>
          <div>
            <p className="font-semibold text-gray-900 mb-2">Training Requirements</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Each staff member must complete training allocated to them to ensure personal and company safety.</li>
              <li>Some training is <strong>mandatory</strong> and must be completed before starting the role.</li>
              <li>Other training must be completed within a specified timeframe, typically during the <strong>three-month probation period</strong>.</li>
              <li><strong>Refresher training</strong> must be carried out annually. Staff will be notified when their refresher training is due.</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-gray-900 mb-2">Roles at Ranna</p>
            <div className="flex flex-wrap gap-1.5">
              {ROLES.map((r, i) => (
                <span key={r} className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full">
                  ({i + 1}) {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const schema = z.object({
  staff_name:       z.string().min(2, "Required"),
  training_name:    z.string().min(2, "Required"),
  date_to_complete: z.string().min(1, "Required"),
  date_completed:   z.string().optional(),
  refresher_date:   z.string().optional(),
  issues_notes:     z.string().optional(),
  staff_initial:    z.string().min(1, "Required"),
  manager_initial:  z.string().min(1, "Required"),
})
type F = z.infer<typeof schema>

export default function TrainingRecordPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date_to_complete: todayISO() },
  })

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Staff Training Log",
      submitted_by: user?.name ?? "",
      date: data.date_completed || data.date_to_complete,
      data,
    })
    toast.success("Training record submitted")
    reset({ date_to_complete: todayISO() })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Training Record Log" description="Compliance Logs" />

      <div className="flex justify-end mb-3">
        <button
          onClick={() => setShowInfo(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
        >
          <Info className="h-3.5 w-3.5" /> Training Requirements
        </button>
      </div>

      <LogFormWrapper title="Staff Training Log" formType="Staff Training Log" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-4">

          {/* Staff Name — full width, prominent */}
          <div className="space-y-1 col-span-2">
            <Label>Staff Name</Label>
            <Input placeholder="Full name of staff member" {...register("staff_name")} />
            {errors.staff_name && <p className="text-xs text-destructive">{errors.staff_name.message}</p>}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>Name of the Training</Label>
            <Input placeholder="e.g. Food Safety Level 2, Fire Safety Awareness" {...register("training_name")} />
            {errors.training_name && <p className="text-xs text-destructive">{errors.training_name.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Date to be Completed</Label>
            <Input type="date" {...register("date_to_complete")} />
            {errors.date_to_complete && <p className="text-xs text-destructive">{errors.date_to_complete.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Date Completed <span className="text-gray-400 font-normal">(if done)</span></Label>
            <Input type="date" {...register("date_completed")} />
          </div>

          <div className="space-y-1 col-span-2">
            <Label>Refresher Training Date <span className="text-gray-400 font-normal">(set once training is completed)</span></Label>
            <Input type="date" {...register("refresher_date")} />
          </div>

          <div className="space-y-1 col-span-2">
            <Label>Any Issue Identified and Action Taken</Label>
            <Textarea placeholder="Describe any issues or actions required…" rows={3} {...register("issues_notes")} />
          </div>

          <div className="space-y-1">
            <Label>Staff Initial (once completed)</Label>
            <Input placeholder="Staff initials" maxLength={5} {...register("staff_initial")} />
            {errors.staff_initial && <p className="text-xs text-destructive">{errors.staff_initial.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Manager Initial (once completed)</Label>
            <Input placeholder="Manager initials" maxLength={5} {...register("manager_initial")} />
            {errors.manager_initial && <p className="text-xs text-destructive">{errors.manager_initial.message}</p>}
          </div>
        </div>
      </LogFormWrapper>

      {showInfo && <InstructionsModal onClose={() => setShowInfo(false)} />}
    </div>
  )
}
