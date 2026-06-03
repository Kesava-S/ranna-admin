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

const CA4_CHECKLIST = [
  "Extinguisher is in correct location",
  "Access is not obstructed",
  "Pressure gauge is in green zone",
  "Safety pin and tamper seal intact",
  "No visible damage or corrosion",
  "Inspection tag/label present and in date",
]

function InstructionModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0">
          <h2 className="font-semibold text-base text-gray-900">Fire Extinguisher Weekly Checklist</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 text-sm text-gray-700 space-y-3 leading-relaxed">
          <p className="text-gray-500 text-xs">Every Thursday at 4:30pm</p>
          <p className="font-semibold text-gray-900">Verify each of the following before completing the form:</p>
          <ul className="space-y-2">
            {CA4_CHECKLIST.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 h-4 w-4 rounded border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center shrink-0 text-emerald-600 text-[10px] font-bold">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function YNRadio({ label, value, onChange, error }: { label: string; value?: string; onChange: (v: "Y" | "N") => void; error?: string }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <div className="flex gap-4 pt-1">
        {(["Y", "N"] as const).map(opt => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" checked={value === opt} onChange={() => onChange(opt)} className="accent-emerald-600" />
            <span className={cn("text-sm font-medium", opt === "Y" ? "text-emerald-700" : "text-red-600")}>
              {opt === "Y" ? "Yes" : "No"}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

const schema = z.object({
  date:         z.string().min(1, "Required"),
  location:     z.string().min(1, "Required"),
  ext_type:     z.string().min(1, "Required"),
  in_place:     z.enum(["Y", "N"], { error: "Required" }),
  pressure_ok:  z.enum(["Y", "N"], { error: "Required" }),
  seal_intact:  z.enum(["Y", "N"], { error: "Required" }),
  condition_ok: z.enum(["Y", "N"], { error: "Required" }),
  fault_notes:  z.string().optional(),
  initials:     z.string().min(1, "Required"),
})
type F = z.infer<typeof schema>

export default function FireExtinguisherPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })
  const w = watch()

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Fire Extinguisher Weekly Check", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Extinguisher check submitted")
    reset({ date: todayISO() })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Fire Extinguisher Log" description="Compliance Logs" />

      <div className="flex justify-end mb-3">
        <button
          onClick={() => setShowInfo(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
        >
          <Info className="h-3.5 w-3.5" /> View Checklist
        </button>
      </div>

      <LogFormWrapper title="Fire Extinguisher Weekly Check" formType="Fire Extinguisher Weekly Check" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Date</Label>
            <Input type="date" {...register("date")} />
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Extinguisher Location</Label>
            <Input placeholder="e.g. Kitchen entrance" {...register("location")} />
            {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Type</Label>
            <select
              {...register("ext_type")}
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Select type…</option>
              <option>CO2</option>
              <option>Water</option>
              <option>Foam</option>
              <option>Powder</option>
            </select>
            {errors.ext_type && <p className="text-xs text-destructive">{errors.ext_type.message}</p>}
          </div>

          <div />

          <YNRadio label="In Place?" value={w.in_place} onChange={v => setValue("in_place", v)} error={errors.in_place?.message} />
          <YNRadio label="Pressure OK?" value={w.pressure_ok} onChange={v => setValue("pressure_ok", v)} error={errors.pressure_ok?.message} />
          <YNRadio label="Seal Intact?" value={w.seal_intact} onChange={v => setValue("seal_intact", v)} error={errors.seal_intact?.message} />
          <YNRadio label="Condition OK?" value={w.condition_ok} onChange={v => setValue("condition_ok", v)} error={errors.condition_ok?.message} />

          <div className="space-y-1 col-span-2">
            <Label>Fault / Action Taken / Any Issue Identified</Label>
            <Textarea placeholder="Describe any faults or actions taken…" rows={3} {...register("fault_notes")} />
          </div>

          <div className="space-y-1">
            <Label>Initials</Label>
            <Input placeholder="Initials" maxLength={5} {...register("initials")} />
            {errors.initials && <p className="text-xs text-destructive">{errors.initials.message}</p>}
          </div>
        </div>
      </LogFormWrapper>

      {showInfo && <InstructionModal onClose={() => setShowInfo(false)} />}
    </div>
  )
}
