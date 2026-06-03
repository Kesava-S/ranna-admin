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

function InstructionsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0">
          <h2 className="font-semibold text-base text-gray-900">Emergency Light Weekly Check Instructions</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 text-sm text-gray-700 space-y-4 leading-relaxed">
          <p className="text-gray-500 text-xs">Every Thursday at 4:30pm — Weekly Functional Test (Short Test)</p>
          <p>
            This log records routine testing of emergency lighting systems in accordance with UK safety standards.
            Weekly function tests and periodic full duration tests should be recorded.
          </p>
          <div>
            <p className="font-semibold text-gray-900 mb-1">Weekly Functional Test (Short Test)</p>
            <p>
              Check that all emergency lights illuminate when power is interrupted. Test duration: a few seconds only.
            </p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <p className="font-semibold text-amber-800 mb-1">Safety Notice</p>
            <p className="text-amber-700">
              Please make sure you are fully trained on how to safely turn off the light power at the switch box in
              the electrical cupboard. <strong>If you do not feel safe, do not proceed with the task.</strong> Ask
              your senior management if you cannot do this.
            </p>
          </div>
          <div>
            <p className="font-semibold text-gray-900 mb-1">What to Record</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Date of test</li>
              <li>Area(s) tested</li>
              <li>Whether all lights worked (Y/N)</li>
              <li>Any faults found</li>
              <li>Action taken for any faults</li>
              <li>Your initials</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

const schema = z.object({
  date:         z.string().min(1, "Required"),
  area_tested:  z.string().min(1, "Required"),
  lights_ok:    z.enum(["Y", "N"], { error: "Required" }),
  faults_found: z.string().optional(),
  fault_action: z.string().optional(),
  initials:     z.string().min(1, "Required"),
})
type F = z.infer<typeof schema>

export default function EmergencyLightingPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })
  const lightsOk = watch("lights_ok")

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Emergency Lighting Log", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Emergency lighting log submitted")
    reset({ date: todayISO() })
    setSubmitting(false)
  })

  return (
    <div>
      <PageHeader title="Emergency Lighting Log" description="Compliance Logs" />

      <div className="flex justify-end mb-3">
        <button
          onClick={() => setShowInfo(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
        >
          <Info className="h-3.5 w-3.5" /> Instructions
        </button>
      </div>

      <LogFormWrapper title="Emergency Light Weekly Check" formType="Emergency Lighting Log" onSubmit={() => onSubmit()} submitting={submitting}>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Date</Label>
            <Input type="date" {...register("date")} />
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>

          <div className="space-y-1">
            <Label>Area Tested</Label>
            <Input placeholder="e.g. Kitchen, Front, Storage" {...register("area_tested")} />
            {errors.area_tested && <p className="text-xs text-destructive">{errors.area_tested.message}</p>}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>Lights Working?</Label>
            <div className="flex gap-4 pt-1">
              {(["Y", "N"] as const).map(opt => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={lightsOk === opt} onChange={() => setValue("lights_ok", opt)} className="accent-emerald-600" />
                  <span className={cn("text-sm font-medium", opt === "Y" ? "text-emerald-700" : "text-red-600")}>
                    {opt === "Y" ? "Yes — All lights working" : "No — Faults found"}
                  </span>
                </label>
              ))}
            </div>
            {errors.lights_ok && <p className="text-xs text-destructive">{errors.lights_ok.message}</p>}
          </div>

          <div className="space-y-1 col-span-2">
            <Label>Faults Found <span className="text-gray-400 font-normal">(if any)</span></Label>
            <Input placeholder="Describe any faults observed" {...register("faults_found")} />
          </div>

          <div className="space-y-1 col-span-2">
            <Label>Fault / Action Taken / Issue Identified and Action Taken</Label>
            <Textarea placeholder="Describe action taken to resolve faults…" rows={3} {...register("fault_action")} />
          </div>

          <div className="space-y-1">
            <Label>Initials</Label>
            <Input placeholder="Initials" maxLength={5} {...register("initials")} />
            {errors.initials && <p className="text-xs text-destructive">{errors.initials.message}</p>}
          </div>
        </div>
      </LogFormWrapper>

      {showInfo && <InstructionsModal onClose={() => setShowInfo(false)} />}
    </div>
  )
}
