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
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle } from "lucide-react"
import { todayISO } from "@/lib/utils"

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "Extra Checks"]
const DAY_COLORS = [
  "bg-blue-50 text-blue-700 border-blue-200",
  "bg-purple-50 text-purple-700 border-purple-200",
  "bg-green-50 text-green-700 border-green-200",
  "bg-orange-50 text-orange-700 border-orange-200",
  "bg-pink-50 text-pink-700 border-pink-200",
  "bg-yellow-50 text-yellow-700 border-yellow-200",
  "bg-red-50 text-red-700 border-red-200",
  "bg-slate-50 text-slate-700 border-slate-200",
]

type DayState = { problems: string; openingDone: boolean; closingDone: boolean; name: string; signed: string }
function emptyDay(): DayState { return { problems: "", openingDone: false, closingDone: false, name: "", signed: "" } }

const SAFE_METHODS = [
  "Have you reviewed your safe methods?",
  "Has allergen information been updated to reflect any menu or ingredient changes?",
  "Have you changed any equipment or processes which change your safe methods?",
  "Have any new suppliers been recorded with contact information?",
  "Does the cleaning schedule require updating?",
  "Have new staff (if applicable) been trained in all safe methods?",
  "Do any existing staff require safe method refresher training?",
  "Are any extra opening or closing checks required?",
  "If any food complaints have been received, have they been investigated and safe methods reviewed?",
  "Have probes been calibrated in the last 4 weeks and results recorded?",
  "Have extra checks been completed and recorded weekly?",
  "Are prove it checks being completed regularly and recorded?",
]

const reviewSchema = z.object({
  problems_observed: z.enum(["yes", "no"], { error: "Required" }),
  problem_details: z.string().optional(),
  what_did_you_do: z.string().optional(),
  additional_details: z.string().optional(),
  name: z.string().min(1),
  signed: z.string().min(1),
  ...Object.fromEntries(SAFE_METHODS.map((_, i) => [`sm_${i}`, z.enum(["yes", "no"], { error: "Required" })])),
})
type ReviewF = z.infer<typeof reviewSchema>

function DiaryTab() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [weekCommencing, setWeekCommencing] = useState(todayISO())
  const [days, setDays] = useState<DayState[]>(() => DAY_NAMES.map(emptyDay))

  function updateDay(i: number, field: keyof DayState, value: string | boolean) {
    setDays(prev => prev.map((d, idx) => idx !== i ? d : { ...d, [field]: value }))
  }

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "SFBB Daily Diary",
      submitted_by: user?.name ?? "",
      date: weekCommencing,
      data: { weekCommencing, days },
    })
    toast.success("SFBB Daily Diary submitted")
    setSub(false)
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">SFBB Daily Diary</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1 max-w-xs">
          <Label>Week Commencing</Label>
          <Input type="date" value={weekCommencing} onChange={e => setWeekCommencing(e.target.value)} />
        </div>
        {DAY_NAMES.map((day, i) => (
          <div key={day} className="rounded-lg border overflow-hidden">
            <div className={`px-4 py-2 text-sm font-semibold border-b ${DAY_COLORS[i]}`}>{day}</div>
            <div className="p-4 space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Any problems or changes – what did you do?</Label>
                <Textarea
                  rows={2}
                  value={days[i].problems}
                  onChange={e => updateDay(i, "problems", e.target.value)}
                  placeholder="Describe any issues or actions taken..."
                />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={days[i].openingDone}
                    onChange={e => updateDay(i, "openingDone", e.target.checked)}
                    className="rounded"
                  />
                  Opening checks ✓
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={days[i].closingDone}
                    onChange={e => updateDay(i, "closingDone", e.target.checked)}
                    className="rounded"
                  />
                  Closing checks ✓
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Name</Label>
                  <Input className="h-8 text-sm" value={days[i].name} onChange={e => updateDay(i, "name", e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Signed</Label>
                  <Input className="h-8 text-sm" value={days[i].signed} onChange={e => updateDay(i, "signed", e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        ))}
        <Button onClick={handleSubmit} disabled={sub}>
          {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
          Submit Daily Diary
        </Button>
      </CardContent>
    </Card>
  )
}

function ReviewTab() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const { register, handleSubmit, watch, reset } = useForm<ReviewF>({
    resolver: zodResolver(reviewSchema),
  })
  const problemsObserved = watch("problems_observed")

  const onSubmit = async (data: ReviewF) => {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "SFBB 4-Weekly Review", submitted_by: data.name, date: todayISO(), data })
    toast.success("4-Weekly Review submitted")
    reset()
    setSub(false)
  }

  return (
    <LogFormWrapper title="4-Weekly Review" formType="SFBB 4-Weekly Review" onSubmit={() => handleSubmit(onSubmit)()} submitting={sub}>
      <div className="space-y-4">
        <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 leading-relaxed">
          Take some time to walk around the kitchen and observe whether safe methods are being followed.
          Write details of any problems below and what you did about it. Also look back over the past 4 weeks'
          diary entries — if you had a serious problem, or the same thing went wrong three times or more, make
          a note of it here, find out why and record what you did to resolve it.{" "}
          <strong>Please remember: this review requires completion even if no problems have been found.</strong>
        </div>

        <div className="space-y-2">
          <Label>Did you observe any problems or did the same issue occur in the diary three times or more?</Label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="radio" value="yes" {...register("problems_observed")} /> Yes
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="radio" value="no" {...register("problems_observed")} /> No
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-lg border overflow-hidden">
          <div className="px-3 py-2 bg-muted/50 border-b col-span-2 grid grid-cols-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Details</span>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">What Did You Do About It?</span>
          </div>
          <div className="px-3 pb-3">
            <Textarea rows={4} {...register("problem_details")} placeholder="Describe any problems observed..." />
          </div>
          <div className="px-3 pb-3">
            <Textarea rows={4} {...register("what_did_you_do")} placeholder="Actions taken to resolve..." />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Safe Method Check List</p>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Question</th>
                  <th className="text-center px-4 py-2 font-medium w-24">Yes / No</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {SAFE_METHODS.map((q, i) => (
                  <tr key={i} className="hover:bg-muted/20">
                    <td className="px-4 py-2">{i + 1}. {q}</td>
                    <td className="px-4 py-2">
                      <div className="flex gap-3 justify-center">
                        <label className="flex items-center gap-1 text-sm cursor-pointer">
                          <input type="radio" value="yes" {...register(`sm_${i}` as keyof ReviewF)} /> Yes
                        </label>
                        <label className="flex items-center gap-1 text-sm cursor-pointer">
                          <input type="radio" value="no" {...register(`sm_${i}` as keyof ReviewF)} /> No
                        </label>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-1">
          <Label>Additional Details</Label>
          <Textarea rows={3} {...register("additional_details")} placeholder="Any additional notes..." />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Name</Label><Input {...register("name")} /></div>
          <div className="space-y-1"><Label>Signed</Label><Input {...register("signed")} /></div>
        </div>
      </div>
    </LogFormWrapper>
  )
}

export default function SFBBPage() {
  return (
    <div>
      <PageHeader title="SFBB Logs" description="Front Staff Logs" />
      <Tabs defaultValue="diary">
        <TabsList className="mb-4">
          <TabsTrigger value="diary">Daily Diary</TabsTrigger>
          <TabsTrigger value="review">4-Weekly Review</TabsTrigger>
        </TabsList>
        <TabsContent value="diary"><DiaryTab /></TabsContent>
        <TabsContent value="review"><ReviewTab /></TabsContent>
      </Tabs>
    </div>
  )
}
