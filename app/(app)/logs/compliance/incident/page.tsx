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

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="col-span-2 text-sm font-semibold text-slate-700 border-b border-border pb-1 mt-2">
      {children}
    </h3>
  )
}

function YNRadio({ label, value, onChange, error }: { label: string; value?: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <div className="flex gap-4 pt-1">
        {["Yes", "No"].map(opt => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" checked={value === opt} onChange={() => onChange(opt)} className="accent-emerald-600" />
            <span className={cn("text-sm font-medium", opt === "Yes" ? "text-emerald-700" : "text-red-600")}>{opt}</span>
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

const schema = z.object({
  reporter_name:     z.string().min(2, "Required"),
  reporter_position: z.string().min(1, "Required"),
  reporter_location: z.string().min(1, "Required"),
  report_date:       z.string().min(1, "Required"),
  injured_name:      z.string().min(2, "Required"),
  injured_type:      z.string().min(1, "Required"),
  injured_contact:   z.string().optional(),
  injured_dob:       z.string().optional(),
  injured_job_role:  z.string().optional(),
  injured_address:   z.string().optional(),
  incident_date:     z.string().min(1, "Required"),
  incident_time:     z.string().min(1, "Required"),
  incident_location: z.string().min(1, "Required"),
  description:       z.string().min(5, "Required"),
  injury_sustained:  z.string().min(2, "Required"),
  first_aid_given:   z.string().min(1, "Required"),
  first_aid_details: z.string().optional(),
  first_aider_name:  z.string().optional(),
  further_action:    z.string().optional(),
  witness_name:      z.string().optional(),
  witness_contact:   z.string().optional(),
  witness_statement: z.string().optional(),
})
type F = z.infer<typeof schema>

export default function AccidentIncidentPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { report_date: todayISO(), incident_date: todayISO(), reporter_name: user?.name ?? "" },
  })

  const firstAid = watch("first_aid_given")

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Accident/Incident Report", submitted_by: user?.name ?? "", date: data.incident_date, data })
    toast.success("Accident/incident report submitted")
    reset({ report_date: todayISO(), incident_date: todayISO(), reporter_name: user?.name ?? "" })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Accident & Incident Report" description="Compliance Logs" />
      <LogFormWrapper title="Accident / Incident Report Form" formType="Accident/Incident Report" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-3">

          <SectionHeading>Details of Person Completing This Form</SectionHeading>
          <div className="space-y-1">
            <Label>Full Name</Label>
            <Input {...register("reporter_name")} />
            {errors.reporter_name && <p className="text-xs text-destructive">{errors.reporter_name.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Position</Label>
            <Input placeholder="e.g. Manager, Kitchen Staff" {...register("reporter_position")} />
            {errors.reporter_position && <p className="text-xs text-destructive">{errors.reporter_position.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Site / Location</Label>
            <Input placeholder="Branch name" {...register("reporter_location")} />
            {errors.reporter_location && <p className="text-xs text-destructive">{errors.reporter_location.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Date</Label>
            <Input type="date" {...register("report_date")} />
            {errors.report_date && <p className="text-xs text-destructive">{errors.report_date.message}</p>}
          </div>

          <SectionHeading>Injured Person Details</SectionHeading>
          <div className="space-y-1">
            <Label>Full Name</Label>
            <Input {...register("injured_name")} />
            {errors.injured_name && <p className="text-xs text-destructive">{errors.injured_name.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Staff / Customer / Visitor</Label>
            <select
              {...register("injured_type")}
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Select…</option>
              <option>Staff</option>
              <option>Customer</option>
              <option>Visitor</option>
            </select>
            {errors.injured_type && <p className="text-xs text-destructive">{errors.injured_type.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Contact Details</Label>
            <Input placeholder="Phone or email" {...register("injured_contact")} />
          </div>
          <div className="space-y-1">
            <Label>Date of Birth</Label>
            <Input type="date" {...register("injured_dob")} />
          </div>
          <div className="space-y-1">
            <Label>Job Role <span className="text-gray-400 font-normal">(if staff)</span></Label>
            <Input {...register("injured_job_role")} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Address</Label>
            <Input placeholder="Injured person's address" {...register("injured_address")} />
          </div>

          <SectionHeading>Incident Details</SectionHeading>
          <div className="space-y-1">
            <Label>Date of Incident</Label>
            <Input type="date" {...register("incident_date")} />
            {errors.incident_date && <p className="text-xs text-destructive">{errors.incident_date.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Time</Label>
            <Input type="time" {...register("incident_time")} />
            {errors.incident_time && <p className="text-xs text-destructive">{errors.incident_time.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Exact Location of Incident</Label>
            <Input placeholder="e.g. Kitchen, near the fryer" {...register("incident_location")} />
            {errors.incident_location && <p className="text-xs text-destructive">{errors.incident_location.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Description of What Happened</Label>
            <Textarea rows={3} placeholder="Describe the incident clearly…" {...register("description")} />
            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Injury Sustained</Label>
            <Textarea rows={2} placeholder="Describe the injury…" {...register("injury_sustained")} />
            {errors.injury_sustained && <p className="text-xs text-destructive">{errors.injury_sustained.message}</p>}
          </div>
          <YNRadio label="First Aid Given?" value={firstAid} onChange={v => setValue("first_aid_given", v)} error={errors.first_aid_given?.message} />

          <SectionHeading>First Aid / Action Taken</SectionHeading>
          <div className="space-y-1 col-span-2">
            <Label>Details of First Aid Given</Label>
            <Textarea rows={2} {...register("first_aid_details")} />
          </div>
          <div className="space-y-1">
            <Label>First Aider Name</Label>
            <Input {...register("first_aider_name")} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Further Action Required</Label>
            <Textarea rows={2} placeholder="e.g. Hospital referral, RIDDOR report…" {...register("further_action")} />
          </div>

          <SectionHeading>Witness Details</SectionHeading>
          <div className="space-y-1">
            <Label>Witness Name <span className="text-gray-400 font-normal">(if any)</span></Label>
            <Input {...register("witness_name")} />
          </div>
          <div className="space-y-1">
            <Label>Witness Contact Details</Label>
            <Input placeholder="Phone or email" {...register("witness_contact")} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Witness Statement</Label>
            <Textarea rows={3} {...register("witness_statement")} />
          </div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
