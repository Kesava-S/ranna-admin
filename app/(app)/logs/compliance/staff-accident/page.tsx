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

const schema = z.object({
  date:              z.string().min(1, "Required"),
  time:              z.string().min(1, "Required"),
  staff_name:        z.string().min(2, "Required"),
  job_role:          z.string().min(1, "Required"),
  department:        z.string().min(1, "Required"),
  nature_of_accident: z.string().min(2, "Required"),
  body_part:         z.string().optional(),
  how_it_happened:   z.string().min(5, "Required"),
  first_aid_given:   z.string().min(1, "Required"),
  first_aider:       z.string().optional(),
  sent_home:         z.string().min(1, "Required"),
  sent_to_hospital:  z.string().min(1, "Required"),
  hospital_name:     z.string().optional(),
  manager_notified:  z.string().min(1, "Required"),
  date_reported:     z.string().min(1, "Required"),
  staff_signature:   z.string().min(1, "Required"),
  manager_signature: z.string().optional(),
  manager_sign_date: z.string().optional(),
})
type F = z.infer<typeof schema>

function RadioGroup({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string
  options: string[]
  value?: string
  onChange: (v: string) => void
  error?: string
}) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <div className="flex gap-4 pt-1">
        {options.map(opt => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" checked={value === opt} onChange={() => onChange(opt)} className="accent-emerald-600" />
            <span className={cn("text-sm font-medium", opt === "Yes" ? "text-emerald-700" : opt === "No" ? "text-red-600" : "text-slate-700")}>
              {opt}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export default function StaffAccidentPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO(), date_reported: todayISO(), staff_name: user?.name ?? "" },
  })

  const sentToHospital = watch("sent_to_hospital")
  const firstAidGiven = watch("first_aid_given")

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Staff Accident Emergency Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Staff accident log submitted")
    reset({ date: todayISO(), date_reported: todayISO(), staff_name: user?.name ?? "" })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Staff Accident Log" description="Compliance Logs" />
      <LogFormWrapper title="Staff Accident Emergency Log" formType="Staff Accident Emergency Log" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-3">

          <SectionHeading>Accident Details</SectionHeading>
          <div className="space-y-1">
            <Label>Date of Accident</Label>
            <Input type="date" {...register("date")} />
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Time of Accident</Label>
            <Input type="time" {...register("time")} />
            {errors.time && <p className="text-xs text-destructive">{errors.time.message}</p>}
          </div>

          <SectionHeading>Staff Details</SectionHeading>
          <div className="space-y-1">
            <Label>Staff Name</Label>
            <Input {...register("staff_name")} />
            {errors.staff_name && <p className="text-xs text-destructive">{errors.staff_name.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Job Role / Position</Label>
            <Input placeholder="e.g. Kitchen Staff, Manager" {...register("job_role")} />
            {errors.job_role && <p className="text-xs text-destructive">{errors.job_role.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Department / Area</Label>
            <Input placeholder="e.g. Kitchen, Front of House, Storage" {...register("department")} />
            {errors.department && <p className="text-xs text-destructive">{errors.department.message}</p>}
          </div>

          <SectionHeading>Injury Details</SectionHeading>
          <div className="space-y-1 col-span-2">
            <Label>Nature of Accident / Injury</Label>
            <Input placeholder="e.g. Burn, cut, slip and fall" {...register("nature_of_accident")} />
            {errors.nature_of_accident && <p className="text-xs text-destructive">{errors.nature_of_accident.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Body Part Injured <span className="text-gray-400 font-normal">(optional)</span></Label>
            <Input placeholder="e.g. Right hand, left knee" {...register("body_part")} />
          </div>
          <div className="space-y-1 col-span-2">
            <Label>How Did the Accident Happen?</Label>
            <Textarea rows={3} placeholder="Describe what happened leading up to and during the accident…" {...register("how_it_happened")} />
            {errors.how_it_happened && <p className="text-xs text-destructive">{errors.how_it_happened.message}</p>}
          </div>

          <SectionHeading>First Aid & Response</SectionHeading>
          <RadioGroup
            label="First Aid Given?"
            options={["Yes", "No"]}
            value={firstAidGiven}
            onChange={v => setValue("first_aid_given", v)}
            error={errors.first_aid_given?.message}
          />
          <div className="space-y-1">
            <Label>First Aider Name <span className="text-gray-400 font-normal">(if yes)</span></Label>
            <Input {...register("first_aider")} />
          </div>
          <RadioGroup
            label="Staff Sent Home?"
            options={["Yes", "No"]}
            value={watch("sent_home")}
            onChange={v => setValue("sent_home", v)}
            error={errors.sent_home?.message}
          />
          <RadioGroup
            label="Sent to Hospital?"
            options={["Yes", "No"]}
            value={sentToHospital}
            onChange={v => setValue("sent_to_hospital", v)}
            error={errors.sent_to_hospital?.message}
          />
          {sentToHospital === "Yes" && (
            <div className="space-y-1 col-span-2">
              <Label>Hospital Name</Label>
              <Input placeholder="Name of hospital attended" {...register("hospital_name")} />
            </div>
          )}

          <SectionHeading>Reporting</SectionHeading>
          <div className="space-y-1">
            <Label>Manager Notified</Label>
            <Input placeholder="Manager's name" {...register("manager_notified")} />
            {errors.manager_notified && <p className="text-xs text-destructive">{errors.manager_notified.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Date Reported</Label>
            <Input type="date" {...register("date_reported")} />
            {errors.date_reported && <p className="text-xs text-destructive">{errors.date_reported.message}</p>}
          </div>

          <SectionHeading>Signatures</SectionHeading>
          <div className="space-y-1">
            <Label>Staff Signature</Label>
            <Input placeholder="Full name as signature" {...register("staff_signature")} />
            {errors.staff_signature && <p className="text-xs text-destructive">{errors.staff_signature.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Manager Signature <span className="text-gray-400 font-normal">(optional)</span></Label>
            <Input placeholder="Full name as signature" {...register("manager_signature")} />
          </div>
          <div className="space-y-1">
            <Label>Date Manager Signed <span className="text-gray-400 font-normal">(optional)</span></Label>
            <Input type="date" {...register("manager_sign_date")} />
          </div>
        </div>
      </LogFormWrapper>
    </div>
  )
}
