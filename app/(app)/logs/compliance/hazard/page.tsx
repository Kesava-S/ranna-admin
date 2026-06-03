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

const schema = z.object({
  report_date:       z.string().min(1, "Required"),
  report_time:       z.string().min(1, "Required"),
  reporter_name:     z.string().min(2, "Required"),
  job_role:          z.string().min(1, "Required"),
  hazard_location:   z.string().min(1, "Required"),
  description:       z.string().min(5, "Required"),
  when_noticed:      z.string().min(1, "Required"),
  still_present:     z.string().min(1, "Required"),
  anyone_harmed:     z.string().min(1, "Required"),
  harm_details:      z.string().optional(),
  immediate_action:  z.string().optional(),
  notified_parties:  z.array(z.string()).min(1, "Select at least one"),
  notified_other:    z.string().optional(),
  management_action: z.string().optional(),
  followup_date:     z.string().optional(),
  reporter_signature: z.string().min(1, "Required"),
  manager_signature:  z.string().optional(),
})
type F = z.infer<typeof schema>

const NOTIFY_OPTIONS = ["Manager", "Supervisor", "First Aider", "Other"]

export default function HazardReportPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [notified, setNotified] = useState<string[]>([])

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { report_date: todayISO(), reporter_name: user?.name ?? "", notified_parties: [] },
  })

  const anyoneHarmed = watch("anyone_harmed")
  const whenNoticed = watch("when_noticed")
  const stillPresent = watch("still_present")

  const toggleNotified = (opt: string) => {
    const next = notified.includes(opt) ? notified.filter(n => n !== opt) : [...notified, opt]
    setNotified(next)
    setValue("notified_parties", next)
  }

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Hazard Report", submitted_by: user?.name ?? "", date: data.report_date, data })
    toast.success("Hazard report submitted")
    setNotified([])
    reset({ report_date: todayISO(), reporter_name: user?.name ?? "", notified_parties: [] })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Hazard Report" description="Compliance Logs" />
      <LogFormWrapper title="Hazard Reporting Form" formType="Hazard Report" onSubmit={() => onSubmit()} submitting={submitting}>
        <p className="col-span-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-2">
          Please report any hazards <strong>immediately</strong> to your supervisor or manager.
          Complete this form as soon as possible, ideally on the same day the hazard is identified.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>1. Date of Report</Label>
            <Input type="date" {...register("report_date")} />
            {errors.report_date && <p className="text-xs text-destructive">{errors.report_date.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>2. Time of Report</Label>
            <Input type="time" {...register("report_time")} />
            {errors.report_time && <p className="text-xs text-destructive">{errors.report_time.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>3. Name of Person Reporting</Label>
            <Input {...register("reporter_name")} />
            {errors.reporter_name && <p className="text-xs text-destructive">{errors.reporter_name.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>4. Job Role</Label>
            <Input placeholder="e.g. Kitchen Staff, Manager" {...register("job_role")} />
            {errors.job_role && <p className="text-xs text-destructive">{errors.job_role.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>5. Location of Hazard</Label>
            <Input placeholder="e.g. Kitchen, storeroom, front area" {...register("hazard_location")} />
            {errors.hazard_location && <p className="text-xs text-destructive">{errors.hazard_location.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>6. Description of the Hazard</Label>
            <Textarea rows={3} placeholder="Please describe clearly what was observed…" {...register("description")} />
            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>7. When was it noticed?</Label>
            <div className="flex gap-4 flex-wrap pt-1">
              {["Today", "Ongoing issue", "Other"].map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={whenNoticed === opt} onChange={() => setValue("when_noticed", opt)} className="accent-emerald-600" />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </div>
            {errors.when_noticed && <p className="text-xs text-destructive">{errors.when_noticed.message}</p>}
            {whenNoticed === "Other" && (
              <Input className="mt-2" placeholder="Specify when…" {...register("when_noticed")} />
            )}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>8. Is this hazard still present?</Label>
            <div className="flex gap-4 flex-wrap pt-1">
              {["Yes", "No", "Not sure"].map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={stillPresent === opt} onChange={() => setValue("still_present", opt)} className="accent-emerald-600" />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </div>
            {errors.still_present && <p className="text-xs text-destructive">{errors.still_present.message}</p>}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>9. Has anyone been harmed or affected?</Label>
            <div className="flex gap-4 pt-1">
              {["No", "Yes"].map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={anyoneHarmed === opt} onChange={() => setValue("anyone_harmed", opt)} className="accent-emerald-600" />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </div>
            {errors.anyone_harmed && <p className="text-xs text-destructive">{errors.anyone_harmed.message}</p>}
            {anyoneHarmed === "Yes" && (
              <Input className="mt-2" placeholder="Name(s) and nature of injury or effect" {...register("harm_details")} />
            )}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>10. Immediate action taken (if any)</Label>
            <Textarea rows={2} {...register("immediate_action")} />
          </div>

          <div className="space-y-1 col-span-2">
            <Label>11. Who was notified?</Label>
            <div className="flex gap-4 flex-wrap pt-1">
              {NOTIFY_OPTIONS.map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={notified.includes(opt)} onChange={() => toggleNotified(opt)} className="accent-emerald-600" />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </div>
            {errors.notified_parties && <p className="text-xs text-destructive">{errors.notified_parties.message}</p>}
            {notified.includes("Other") && (
              <Input className="mt-2" placeholder="Specify other…" {...register("notified_other")} />
            )}
          </div>

          <div className="space-y-1">
            <Label>12. Signature of Reporter</Label>
            <Input placeholder="Full name as signature" {...register("reporter_signature")} />
            {errors.reporter_signature && <p className="text-xs text-destructive">{errors.reporter_signature.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>13. Signature of Manager / Supervisor <span className="text-gray-400 font-normal">(on receipt)</span></Label>
            <Input placeholder="Full name as signature" {...register("manager_signature")} />
          </div>

          <div className="space-y-1 col-span-2">
            <Label>14. Action Taken by Management <span className="text-gray-400 font-normal">(complete after investigation)</span></Label>
            <Textarea rows={3} {...register("management_action")} />
          </div>

          <div className="space-y-1">
            <Label>15. Date of Follow-Up / Resolution</Label>
            <Input type="date" {...register("followup_date")} />
          </div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
