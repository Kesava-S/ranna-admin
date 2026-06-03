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
import { Button } from "@/components/ui/button"
import { cn, todayISO } from "@/lib/utils"

// ── Instruction modals ────────────────────────────────────────────────────

function InstructionModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold text-base text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 text-sm text-gray-700 space-y-4 leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  )
}

function WeeklyInstructions({ onClose }: { onClose: () => void }) {
  return (
    <InstructionModal title="CA.3 — Weekly Fire Drill Test Instructions" onClose={onClose}>
      <div>
        <p className="font-semibold text-gray-900 mb-1">Fire Drill Preparation</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Choose a <strong>set day and time each week</strong> (e.g. Every Thursday 4:30pm)</li>
          <li>Inform staff in advance: <em>"Fire alarm test – no action required"</em></li>
          <li>Notify any monitoring centre or alarm company (if connected) to avoid false call-outs</li>
          <li>Ensure a <strong>different call point is tested each week</strong> (rotation system)</li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">Conduct Test</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Use the <strong>test key</strong> to activate a manual call point</li>
          <li>Check that alarm sounds clearly throughout the premises</li>
          <li>Check that the control panel receives the signal and shows correct zone</li>
          <li>Let alarm run for a <strong>short duration (5–10 seconds)</strong></li>
          <li>Reset the system from the control panel</li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">What to Check</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Alarm is <strong>audible in all areas</strong> (kitchen, toilets, storage, front area)</li>
          <li>No <strong>fault lights or errors</strong> on the panel</li>
          <li>Call point is <strong>undamaged and resets correctly</strong></li>
          <li>Sounders are <strong>working and loud enough</strong></li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">Recording the Test</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Record: Date &amp; time, Call point/zone tested, Result (pass/fail), Any faults identified, Action taken</li>
          <li>Example entry: <em>"Tested Call Point 3 (Kitchen). Alarm sounded correctly. No faults."</em></li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">If There Is a Problem</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>If alarm fails or is not audible: record the fault immediately, inform management, contact your fire alarm engineer</li>
          <li>If system is down: implement <strong>temporary fire watch measures</strong> until fixed</li>
        </ul>
      </div>
    </InstructionModal>
  )
}

function AnnualInstructions({ onClose }: { onClose: () => void }) {
  return (
    <InstructionModal title="CA.2 — Annual Fire Drill Instructions" onClose={onClose}>
      <div>
        <p className="font-semibold text-gray-900 mb-1">1. Planning the Drill</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Choose a realistic time</li>
          <li>Inform key personnel only</li>
          <li>Ensure exits are clear</li>
          <li>Assign roles (Fire Marshal, Sweepers, Timer)</li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">2. Starting the Drill</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Activate fire alarm</li>
          <li>Treat as real emergency</li>
          <li>No prior warning to general staff</li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">3. Evacuation Process</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Stop work immediately</li>
          <li>Guide customers calmly</li>
          <li>Use nearest exit — do not collect belongings</li>
          <li>Fire marshals check all areas (toilets, kitchen, storage rooms)</li>
          <li>Ensure no one is left behind</li>
          <li>Everyone gathers at the <strong>designated assembly point</strong></li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">4. Roll Call &amp; Timing</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Take headcount using staff register and visitor log</li>
          <li>Record evacuation time</li>
          <li>Identify missing persons</li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">5. Review &amp; Record</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Conduct debrief</li>
          <li>Identify issues</li>
          <li>Record findings in log book</li>
        </ul>
      </div>
    </InstructionModal>
  )
}

// ── Weekly form ───────────────────────────────────────────────────────────

const weeklySchema = z.object({
  year:           z.string().min(4, "Required"),
  week_number:    z.string().min(1, "Required"),
  call_point:     z.string().min(1, "Required"),
  result:         z.enum(["Pass", "Fail"], { error: "Required" }),
  remedial_notes: z.string().optional(),
  datetime_done:  z.string().min(1, "Required"),
  tester_name:    z.string().min(2, "Required"),
})
type WeeklyF = z.infer<typeof weeklySchema>

function WeeklyForm() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const currentYear = new Date().getFullYear().toString()

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<WeeklyF>({
    resolver: zodResolver(weeklySchema),
    defaultValues: { year: currentYear, datetime_done: todayISO() },
  })

  const result = watch("result")

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Weekly Fire Drill Log",
      submitted_by: user?.name ?? "",
      date: data.datetime_done,
      data,
    })
    toast.success("Weekly fire drill log submitted")
    reset({ year: currentYear, datetime_done: todayISO() })
    setSubmitting(false)
  })

  const weeks = Array.from({ length: 52 }, (_, i) => i + 1)

  return (
    <LogFormWrapper title="Record Weekly Fire Drill Test" formType="Weekly Fire Drill Log" onSubmit={() => onSubmit()} submitting={submitting}>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Year</Label>
          <Input type="number" min="2020" max="2099" {...register("year")} />
          {errors.year && <p className="text-xs text-destructive">{errors.year.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Week Number</Label>
          <select
            {...register("week_number")}
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">Select week…</option>
            {weeks.map(w => (
              <option key={w} value={`Week ${w}`}>Week {w}</option>
            ))}
          </select>
          {errors.week_number && <p className="text-xs text-destructive">{errors.week_number.message}</p>}
        </div>

        <div className="space-y-1 col-span-2">
          <Label>Fire Alarm Call Point / Detector Tested</Label>
          <Input placeholder="e.g. Call Point 3 (Kitchen)" {...register("call_point")} />
          {errors.call_point && <p className="text-xs text-destructive">{errors.call_point.message}</p>}
        </div>

        <div className="space-y-1 col-span-2">
          <Label>Result</Label>
          <div className="flex gap-4 pt-1">
            {(["Pass", "Fail"] as const).map(opt => (
              <label key={opt} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value={opt}
                  checked={result === opt}
                  onChange={() => setValue("result", opt)}
                  className="accent-emerald-600"
                />
                <span className={cn("text-sm font-medium", opt === "Pass" ? "text-emerald-700" : "text-red-600")}>
                  {opt}
                </span>
              </label>
            ))}
          </div>
          {errors.result && <p className="text-xs text-destructive">{errors.result.message}</p>}
        </div>

        <div className="space-y-1 col-span-2">
          <Label>Remedial Action Required / Faults Identified and Action Taken</Label>
          <Textarea
            placeholder="e.g. Sounder in store room was faint — engineer contacted."
            rows={3}
            {...register("remedial_notes")}
          />
        </div>

        <div className="space-y-1">
          <Label>Date &amp; Time Completed</Label>
          <Input type="datetime-local" {...register("datetime_done")} />
          {errors.datetime_done && <p className="text-xs text-destructive">{errors.datetime_done.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Name of Tester (print)</Label>
          <Input placeholder="Full name" {...register("tester_name")} />
          {errors.tester_name && <p className="text-xs text-destructive">{errors.tester_name.message}</p>}
        </div>
      </div>
    </LogFormWrapper>
  )
}

// ── Annual form ───────────────────────────────────────────────────────────

const annualSchema = z.object({
  datetime:           z.string().min(1, "Required"),
  total_evacuated:    z.string().min(1, "Required"),
  evacuation_time:    z.string().min(1, "Required"),
  issues_and_actions: z.string().optional(),
  tester_name:        z.string().min(2, "Required"),
})
type AnnualF = z.infer<typeof annualSchema>

function AnnualForm() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AnnualF>({
    resolver: zodResolver(annualSchema),
    defaultValues: { datetime: todayISO() },
  })

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Annual Fire Drill Log",
      submitted_by: user?.name ?? "",
      date: data.datetime,
      data,
    })
    toast.success("Annual fire drill log submitted")
    reset({ datetime: todayISO() })
    setSubmitting(false)
  })

  return (
    <LogFormWrapper title="Record Annual Fire Drill" formType="Annual Fire Drill Log" onSubmit={() => onSubmit()} submitting={submitting}>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1 col-span-2">
          <Label>Date &amp; Time of Drill</Label>
          <Input type="datetime-local" {...register("datetime")} />
          {errors.datetime && <p className="text-xs text-destructive">{errors.datetime.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Total People Evacuated</Label>
          <Input type="number" min="0" placeholder="0" {...register("total_evacuated")} />
          {errors.total_evacuated && <p className="text-xs text-destructive">{errors.total_evacuated.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Evacuation Time (mins:secs)</Label>
          <Input placeholder="e.g. 3:45" {...register("evacuation_time")} />
          {errors.evacuation_time && <p className="text-xs text-destructive">{errors.evacuation_time.message}</p>}
        </div>

        <div className="space-y-1 col-span-2">
          <Label>Issues Identified and Actions Taken</Label>
          <Textarea
            placeholder="Describe any issues found and steps taken to resolve them…"
            rows={4}
            {...register("issues_and_actions")}
          />
        </div>

        <div className="space-y-1 col-span-2">
          <Label>Name of Tester (print)</Label>
          <Input placeholder="Full name" {...register("tester_name")} />
          {errors.tester_name && <p className="text-xs text-destructive">{errors.tester_name.message}</p>}
        </div>
      </div>
    </LogFormWrapper>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────

type DrillTab = "weekly" | "annual"

export default function FireDrillPage() {
  const [tab, setTab] = useState<DrillTab>("weekly")
  const [showInfo, setShowInfo] = useState(false)

  return (
    <div>
      <PageHeader title="Fire Drill Log" description="Compliance Logs" />

      {/* Tab switcher + info button */}
      <div className="flex items-center gap-2 mb-5">
        <div className="flex bg-muted rounded-lg p-1 gap-1">
          {(["weekly", "annual"] as DrillTab[]).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setShowInfo(false) }}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                tab === t
                  ? "bg-white shadow text-gray-900"
                  : "text-muted-foreground hover:text-gray-700"
              )}
            >
              {t === "weekly" ? "Weekly Fire Drill" : "Annual Fire Drill"}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowInfo(true)}
          title={`View ${tab} fire drill instructions`}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
        >
          <Info className="h-3.5 w-3.5" />
          Instructions
        </button>
      </div>

      {tab === "weekly" ? <WeeklyForm /> : <AnnualForm />}

      {showInfo && tab === "weekly" && <WeeklyInstructions onClose={() => setShowInfo(false)} />}
      {showInfo && tab === "annual" && <AnnualInstructions onClose={() => setShowInfo(false)} />}
    </div>
  )
}
