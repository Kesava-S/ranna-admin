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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn, todayISO } from "@/lib/utils"

// ── Shared ────────────────────────────────────────────────────────────────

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

// ── CA.8b Accident / Incident Report ─────────────────────────────────────

const incidentSchema = z.object({
  // Person completing
  reporter_name:     z.string().min(2, "Required"),
  reporter_position: z.string().min(1, "Required"),
  reporter_location: z.string().min(1, "Required"),
  report_date:       z.string().min(1, "Required"),
  // Injured person
  injured_name:      z.string().min(2, "Required"),
  injured_type:      z.string().min(1, "Required"),
  injured_contact:   z.string().optional(),
  injured_dob:       z.string().optional(),
  injured_job_role:  z.string().optional(),
  injured_address:   z.string().optional(),
  // Incident details
  incident_date:     z.string().min(1, "Required"),
  incident_time:     z.string().min(1, "Required"),
  incident_location: z.string().min(1, "Required"),
  description:       z.string().min(5, "Required"),
  injury_sustained:  z.string().min(2, "Required"),
  first_aid_given:   z.string().min(1, "Required"),
  // First aid
  first_aid_details: z.string().optional(),
  first_aider_name:  z.string().optional(),
  further_action:    z.string().optional(),
  // Witness
  witness_name:      z.string().optional(),
  witness_contact:   z.string().optional(),
  witness_statement: z.string().optional(),
})
type IncidentF = z.infer<typeof incidentSchema>

function AccidentForm() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<IncidentF>({
    resolver: zodResolver(incidentSchema),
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
    <LogFormWrapper title="CA.8b — Accident / Incident Report Form" formType="Accident/Incident Report" onSubmit={() => onSubmit()} submitting={submitting}>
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
  )
}

// ── CA.9 Hazard Reporting Form ────────────────────────────────────────────

const hazardSchema = z.object({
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
})
type HazardF = z.infer<typeof hazardSchema>

const NOTIFY_OPTIONS = ["Manager", "Supervisor", "First Aider", "Other"]

function HazardForm() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [notified, setNotified] = useState<string[]>([])

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<HazardF>({
    resolver: zodResolver(hazardSchema),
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
    <LogFormWrapper title="CA.9 — Ranna Hazard Reporting Form" formType="Hazard Report" onSubmit={() => onSubmit()} submitting={submitting}>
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
  )
}

// ── CA.10 Customer Feedback & Complaint ───────────────────────────────────

const feedbackSchema = z.object({
  date:            z.string().min(1, "Required"),
  feedback_summary: z.string().min(2, "Required"),
  type:            z.enum(["Positive", "Negative"], { error: "Required" }),
  action_taken:    z.string().min(2, "Required"),
  staff_involved:  z.string().optional(),
  staff_name:      z.string().min(2, "Required"),
})
type FeedbackF = z.infer<typeof feedbackSchema>

const complaintSchema = z.object({
  date:            z.string().min(1, "Required"),
  customer_name:   z.string().optional(),
  contact_details: z.string().optional(),
  order_number:    z.string().optional(),
  nature:          z.string().min(2, "Required"),
  details:         z.string().min(5, "Required"),
  immediate_action: z.string().min(2, "Required"),
  escalated:       z.string().min(1, "Required"),
  resolution:      z.string().optional(),
  compensation:    z.string().optional(),
  followup:        z.string().optional(),
  manager_name:    z.string().min(2, "Required"),
})
type ComplaintF = z.infer<typeof complaintSchema>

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

function CustomerComplaintTab() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [activeSection, setActiveSection] = useState<"feedback" | "complaint">("feedback")

  const [subF, setSubF] = useState(false)
  const [subC, setSubC] = useState(false)

  const fForm = useForm<FeedbackF>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { date: todayISO() },
  })
  const cForm = useForm<ComplaintF>({
    resolver: zodResolver(complaintSchema),
    defaultValues: { date: todayISO() },
  })

  const fType = fForm.watch("type")
  const escalated = cForm.watch("escalated")

  const onFeedback = fForm.handleSubmit(async data => {
    setSubF(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Customer Feedback Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Customer feedback logged")
    fForm.reset({ date: todayISO() })
    setSubF(false)
  })

  const onComplaint = cForm.handleSubmit(async data => {
    setSubC(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Customer Complaint Record", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Customer complaint record submitted")
    cForm.reset({ date: todayISO() })
    setSubC(false)
  })

  return (
    <div>
      {/* CA.10 Procedure info box */}
      <div className="mb-4 border border-slate-200 rounded-lg bg-slate-50 px-4 py-3">
        <p className="text-xs font-semibold text-slate-700 mb-2">CA.10 — Customer Complaint Handling Procedure</p>
        <ol className="text-xs text-slate-600 space-y-0.5 list-decimal pl-4">
          {CA10_PROCEDURE.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </div>

      {/* Sub-section toggle */}
      <div className="flex bg-muted rounded-lg p-1 gap-1 mb-4 w-fit">
        {(["feedback", "complaint"] as const).map(s => (
          <button
            key={s}
            onClick={() => setActiveSection(s)}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
              activeSection === s ? "bg-white shadow text-gray-900" : "text-muted-foreground hover:text-gray-700"
            )}
          >
            {s === "feedback" ? "Customer Feedback Log" : "Complaint Record"}
          </button>
        ))}
      </div>

      {activeSection === "feedback" && (
        <LogFormWrapper title="CA.10 — Customer Feedback Log" formType="Customer Feedback Log" onSubmit={() => onFeedback()} submitting={subF}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Date</Label>
              <Input type="date" {...fForm.register("date")} />
              {fForm.formState.errors.date && <p className="text-xs text-destructive">{fForm.formState.errors.date.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Type</Label>
              <div className="flex gap-4 pt-1">
                {(["Positive", "Negative"] as const).map(opt => (
                  <label key={opt} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={fType === opt} onChange={() => fForm.setValue("type", opt)} className="accent-emerald-600" />
                    <span className={cn("text-sm font-medium", opt === "Positive" ? "text-emerald-700" : "text-red-600")}>{opt}</span>
                  </label>
                ))}
              </div>
              {fForm.formState.errors.type && <p className="text-xs text-destructive">{fForm.formState.errors.type.message}</p>}
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Feedback Summary</Label>
              <Textarea rows={2} placeholder="Summarise the customer feedback…" {...fForm.register("feedback_summary")} />
              {fForm.formState.errors.feedback_summary && <p className="text-xs text-destructive">{fForm.formState.errors.feedback_summary.message}</p>}
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Action Taken</Label>
              <Textarea rows={2} {...fForm.register("action_taken")} />
              {fForm.formState.errors.action_taken && <p className="text-xs text-destructive">{fForm.formState.errors.action_taken.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Staff Involved <span className="text-gray-400 font-normal">(optional)</span></Label>
              <Input {...fForm.register("staff_involved")} />
            </div>
            <div className="space-y-1">
              <Label>Staff Name</Label>
              <Input placeholder="Name of staff completing this form" {...fForm.register("staff_name")} />
              {fForm.formState.errors.staff_name && <p className="text-xs text-destructive">{fForm.formState.errors.staff_name.message}</p>}
            </div>
          </div>
        </LogFormWrapper>
      )}

      {activeSection === "complaint" && (
        <LogFormWrapper title="CA.10 — Customer Complaint Record" formType="Customer Complaint Record" onSubmit={() => onComplaint()} submitting={subC}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Date of Complaint</Label>
              <Input type="date" {...cForm.register("date")} />
              {cForm.formState.errors.date && <p className="text-xs text-destructive">{cForm.formState.errors.date.message}</p>}
            </div>
            <div className="space-y-1">
              <Label>Customer Name <span className="text-gray-400 font-normal">(optional)</span></Label>
              <Input {...cForm.register("customer_name")} />
            </div>
            <div className="space-y-1">
              <Label>Contact Details</Label>
              <Input placeholder="Phone or email" {...cForm.register("contact_details")} />
            </div>
            <div className="space-y-1">
              <Label>Order Number <span className="text-gray-400 font-normal">(if applicable)</span></Label>
              <Input {...cForm.register("order_number")} />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Nature of Complaint</Label>
              <Input placeholder="e.g. Food quality, delivery, staff behaviour" {...cForm.register("nature")} />
              {cForm.formState.errors.nature && <p className="text-xs text-destructive">{cForm.formState.errors.nature.message}</p>}
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Details of Incident</Label>
              <Textarea rows={3} placeholder="Describe what happened in detail…" {...cForm.register("details")} />
              {cForm.formState.errors.details && <p className="text-xs text-destructive">{cForm.formState.errors.details.message}</p>}
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Immediate Action Taken</Label>
              <Textarea rows={2} {...cForm.register("immediate_action")} />
              {cForm.formState.errors.immediate_action && <p className="text-xs text-destructive">{cForm.formState.errors.immediate_action.message}</p>}
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Escalated to Head Office?</Label>
              <div className="flex gap-4 pt-1">
                {["Yes", "No"].map(opt => (
                  <label key={opt} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={escalated === opt} onChange={() => cForm.setValue("escalated", opt)} className="accent-emerald-600" />
                    <span className={cn("text-sm font-medium", opt === "Yes" ? "text-emerald-700" : "text-slate-600")}>{opt}</span>
                  </label>
                ))}
              </div>
              {cForm.formState.errors.escalated && <p className="text-xs text-destructive">{cForm.formState.errors.escalated.message}</p>}
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Complaint Resolution Outcome</Label>
              <Textarea rows={2} {...cForm.register("resolution")} />
            </div>
            <div className="space-y-1">
              <Label>Compensation Given <span className="text-gray-400 font-normal">(if any)</span></Label>
              <Input placeholder="e.g. Refund £10, free meal" {...cForm.register("compensation")} />
            </div>
            <div className="space-y-1">
              <Label>Follow-up Required</Label>
              <Input placeholder="e.g. Call customer by 05/06/2026" {...cForm.register("followup")} />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Manager Name &amp; Signature</Label>
              <Input placeholder="Manager's full name" {...cForm.register("manager_name")} />
              {cForm.formState.errors.manager_name && <p className="text-xs text-destructive">{cForm.formState.errors.manager_name.message}</p>}
            </div>
          </div>
        </LogFormWrapper>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────

export default function IncidentHazardComplaintPage() {
  return (
    <div>
      <PageHeader title="Incident / Hazard / Complaint Logs" description="Compliance Logs" />
      <Tabs defaultValue="incident">
        <TabsList className="mb-4">
          <TabsTrigger value="incident">Accident &amp; Incident</TabsTrigger>
          <TabsTrigger value="hazard">Hazard Report</TabsTrigger>
          <TabsTrigger value="complaint">Customer Feedback &amp; Complaint</TabsTrigger>
        </TabsList>
        <TabsContent value="incident"><AccidentForm /></TabsContent>
        <TabsContent value="hazard"><HazardForm /></TabsContent>
        <TabsContent value="complaint"><CustomerComplaintTab /></TabsContent>
      </Tabs>
    </div>
  )
}
