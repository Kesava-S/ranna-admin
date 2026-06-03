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

// ── Sample data ───────────────────────────────────────────────────────────

const SAMPLE_FEEDBACK = [
  { date: "2026-05-28", type: "Positive", summary: "Excellent biryani, very flavourful and generous portion.", action: "Thanked customer, shared with kitchen team.", staff: "Aisha K." },
  { date: "2026-05-21", type: "Negative", summary: "Delivery was 30 minutes late and food arrived cold.", action: "Apologised, offered 20% discount on next order.", staff: "Raj M." },
  { date: "2026-05-14", type: "Positive", summary: "Staff were incredibly friendly and welcoming.", action: "Recognised front staff in team meeting.", staff: "Priya S." },
  { date: "2026-05-07", type: "Negative", summary: "Order missing two items.", action: "Refunded missing items, updated packing checklist.", staff: "Omar T." },
]

const SAMPLE_COMPLAINTS = [
  { date: "2026-05-25", customer: "J. Patel", nature: "Food quality", details: "Found a foreign object in curry.", immediate: "Full refund issued, meal disposed, kitchen inspected.", escalated: "Yes", resolution: "Apology letter sent, process reviewed with head chef.", manager: "Meena R." },
  { date: "2026-05-18", customer: "Anonymous", nature: "Staff behaviour", details: "Customer felt front staff were dismissive.", immediate: "Manager spoke with customer and apologised.", escalated: "No", resolution: "Staff briefed on customer service standards.", manager: "Meena R." },
  { date: "2026-05-10", customer: "L. Singh", nature: "Delivery", details: "Order delivered to wrong address.", immediate: "New order dispatched at no charge.", escalated: "No", resolution: "Confirmed correct address with platform provider.", manager: "Raj M." },
]

// ── Procedure modal ───────────────────────────────────────────────────────

function ProcedureModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0">
          <h2 className="font-semibold text-base text-gray-900">Customer Complaint Handling Procedure</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 text-sm text-gray-700 leading-relaxed">
          <ol className="space-y-2 list-decimal pl-4">
            {CA10_PROCEDURE.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

// ── Feedback ──────────────────────────────────────────────────────────────

const feedbackSchema = z.object({
  date:             z.string().min(1, "Required"),
  feedback_summary: z.string().min(2, "Required"),
  type:             z.enum(["Positive", "Negative"], { error: "Required" }),
  action_taken:     z.string().min(2, "Required"),
  staff_involved:   z.string().optional(),
  staff_name:       z.string().min(2, "Required"),
})
type FeedbackF = z.infer<typeof feedbackSchema>

function FeedbackTab() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FeedbackF>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { date: todayISO() },
  })
  const fType = watch("type")

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Customer Feedback Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Customer feedback logged")
    reset({ date: todayISO() })
    setSubmitting(false)
  })

  return (
    <div className="space-y-6">
      {/* Form */}
      <LogFormWrapper title="Log New Feedback" formType="Customer Feedback Log" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Date</Label>
            <Input type="date" {...register("date")} />
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Type</Label>
            <div className="flex gap-4 pt-1">
              {(["Positive", "Negative"] as const).map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={fType === opt} onChange={() => setValue("type", opt)} className="accent-emerald-600" />
                  <span className={cn("text-sm font-medium", opt === "Positive" ? "text-emerald-700" : "text-red-600")}>{opt}</span>
                </label>
              ))}
            </div>
            {errors.type && <p className="text-xs text-destructive">{errors.type.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Feedback Summary</Label>
            <Textarea rows={2} placeholder="Summarise the customer feedback…" {...register("feedback_summary")} />
            {errors.feedback_summary && <p className="text-xs text-destructive">{errors.feedback_summary.message}</p>}
          </div>
          <div className="space-y-1 col-span-2">
            <Label>Action Taken</Label>
            <Textarea rows={2} {...register("action_taken")} />
            {errors.action_taken && <p className="text-xs text-destructive">{errors.action_taken.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Staff Involved <span className="text-gray-400 font-normal">(optional)</span></Label>
            <Input {...register("staff_involved")} />
          </div>
          <div className="space-y-1">
            <Label>Staff Name</Label>
            <Input placeholder="Name of staff completing this form" {...register("staff_name")} />
            {errors.staff_name && <p className="text-xs text-destructive">{errors.staff_name.message}</p>}
          </div>
        </div>
      </LogFormWrapper>

      {/* Recent records */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-2">Recent Feedback</h3>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Date</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Type</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Summary</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Action Taken</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Staff</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_FEEDBACK.map((row, i) => (
                <tr key={i} className="border-t border-border hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">{row.date}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                      row.type === "Positive" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                    )}>
                      {row.type}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 max-w-xs text-gray-700">{row.summary}</td>
                  <td className="px-3 py-2.5 max-w-xs text-gray-500">{row.action}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">{row.staff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Complaint ─────────────────────────────────────────────────────────────

const complaintSchema = z.object({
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
type ComplaintF = z.infer<typeof complaintSchema>

function ComplaintTab() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ComplaintF>({
    resolver: zodResolver(complaintSchema),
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
    <div className="space-y-6">
      {/* Form */}
      <LogFormWrapper title="Log New Complaint" formType="Customer Complaint Record" onSubmit={() => onSubmit()} submitting={submitting}>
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

      {/* Recent records */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-2">Recent Complaints</h3>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Date</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Customer</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Nature</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Immediate Action</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Escalated</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Resolution</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Manager</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_COMPLAINTS.map((row, i) => (
                <tr key={i} className="border-t border-border hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">{row.date}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{row.customer}</td>
                  <td className="px-3 py-2.5 text-gray-700">{row.nature}</td>
                  <td className="px-3 py-2.5 max-w-[180px] text-gray-500">{row.immediate}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                      row.escalated === "Yes" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"
                    )}>
                      {row.escalated}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 max-w-[180px] text-gray-500">{row.resolution}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">{row.manager}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────

type Tab = "feedback" | "complaint"

export default function CustomerFeedbackComplaintPage() {
  const [tab, setTab] = useState<Tab>("feedback")
  const [showProcedure, setShowProcedure] = useState(false)

  return (
    <div>
      <PageHeader title="Customer Feedback & Complaint" description="Compliance Logs" />

      <div className="flex items-center justify-between mb-4">
        <div className="flex bg-muted rounded-lg p-1 gap-1">
          {(["feedback", "complaint"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                tab === t ? "bg-white shadow text-gray-900" : "text-muted-foreground hover:text-gray-700"
              )}
            >
              {t === "feedback" ? "Customer Feedback" : "Customer Complaint"}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowProcedure(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
        >
          <Info className="h-3.5 w-3.5" /> Handling Procedure
        </button>
      </div>

      {tab === "feedback" ? <FeedbackTab /> : <ComplaintTab />}

      {showProcedure && <ProcedureModal onClose={() => setShowProcedure(false)} />}
    </div>
  )
}
