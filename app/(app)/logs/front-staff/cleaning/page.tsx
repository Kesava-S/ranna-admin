"use client"

import { useState } from "react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, CheckCircle, Check } from "lucide-react"
import { cn, todayISO } from "@/lib/utils"

const SECTIONS = [
  {
    time: "4:00pm – 5:30pm (Opening)",
    color: "bg-blue-600",
    items: [
      "All appropriate lights switched on including outside lighting; turn sign to OPEN",
      "All tablets (Just Eat, Deliveroo, Uber), Epos, TVs, card machine and phones switched on, logged in and on charge",
      "Front door given quick clean with antibacterial and window spray; broom outside",
      "Use duster on all appliances including AC, wall frames, ceiling lights",
      "All tables and chairs given quick clean — dust free and tidy",
      "Vacuum carpet and corners; mop floor",
      "Sufficient paper rolls in each printer; additional roll placed above printers",
      "Front area clean and presentable; customer toilet has paper roll and hand soap",
      "Check for any pest with torch; confirm kitchen staff have done the same",
      "All chutneys and salad ready for the evening",
      "Check drinks and ice cream fridges; refill if required",
      "Ensure delivery bags, cutlery and tissues stocked and in correct position",
      "Check escape route and gangways — no obstacles",
      "Fire exit doors unobstructed inside and outside; doors left unlocked",
      "Fire extinguishers all in correct position",
      "General fire safety check; all signage in correct position",
      "Emergency lights in working order (green light showing)",
      "All staff dressed appropriately (correct uniform, shoes, apron, hat)",
      "Fridge/freezer temp check and opening paperwork completed",
      "Staff sign-in sheet completed",
    ],
  },
  {
    time: "5:30pm – 9:30pm (During Service)",
    color: "bg-green-600",
    items: [
      "Maintain cleanliness throughout shift; keep receipts organised",
      "Handle all calls, walk-ins and online orders professionally",
      "Monitor every order from kitchen to customer — hot and on time",
      "All manual entry orders carefully inputted; check items, name and address",
      "All orders checked against receipt before chutneys and stapled on each corner",
      "Drinks kept separate from food bag; placed in side bag or separate bag",
      "Clean customer toilet after every use or at least every hour if busy",
    ],
  },
  {
    time: "10:00pm – Closing (End of Shift)",
    color: "bg-red-600",
    items: [
      "EOD calculation done around 9:30pm on separate paper",
      "Driver calculation and sign-out timesheet completed",
      "Do not turn off any device until two minutes after closing time",
      "Complete EOD report correctly with delivery driver calculations and staff attendance",
      "All machinery not needed left on are turned off; all lights switched off",
      "Gas turned off; windows and all exits locked before leaving",
      "All broken appliances reported to head office",
      "Any customer feedback reported to head office (good or bad)",
      "Opening/Closing paperwork check completed",
    ],
  },
]

const WEEKLY = [
  { day: "Monday",   tasks: ["Fire alarm test", "Emergency lighting test", "Record results and send safety report", "Check first aid box is stocked"] },
  { day: "Tuesday",  tasks: ["Send kitchen stock order to relevant person"] },
  { day: "Saturday", tasks: ["Check/send full front stock requirement", "Prepare and send next week's staff rota", "Compile and send staff working hours", "Current week cash & receipts calculation (by 6 PM)"] },
  { day: "Sunday",   tasks: ["Check stock delivery, verify expiry dates, store FIFO", "Clean whole premises inside and outside"] },
]

const ALL_TASK_IDS = SECTIONS.flatMap((s, si) => s.items.map((_, ii) => `${si}-${ii}`))

export default function DailyTaskListPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [checked, setChecked] = useState<Set<string>>(new Set())

  function toggle(id: string) {
    setChecked(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const total = ALL_TASK_IDS.length
  const done = ALL_TASK_IDS.filter(id => checked.has(id)).length
  const pct = total ? Math.round((done / total) * 100) : 0

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Daily Task List",
      submitted_by: user?.name ?? "",
      date: todayISO(),
      data: { completed: done, total, percent: pct, checked: [...checked] },
    })
    toast.success("Daily task list submitted")
    setSub(false)
  }

  return (
    <div>
      <PageHeader title="Daily Task List" description="Front Staff Logs" />
      <div className="max-w-3xl space-y-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-sm font-medium">{done} / {total} tasks completed</span>
              <span className="text-sm font-semibold text-primary">{pct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </CardContent>
        </Card>

        {SECTIONS.map((section, si) => (
          <div key={si} className="rounded-lg border overflow-hidden">
            <div className={cn("px-4 py-2.5 text-white text-sm font-semibold", section.color)}>
              {section.time}
            </div>
            <div className="divide-y">
              {section.items.map((item, ii) => {
                const id = `${si}-${ii}`
                const isChecked = checked.has(id)
                return (
                  <button
                    key={ii}
                    onClick={() => toggle(id)}
                    className={cn(
                      "w-full flex items-start gap-3 px-4 py-3 text-left text-sm transition-colors",
                      isChecked ? "bg-green-50 text-green-800" : "hover:bg-muted/30"
                    )}
                  >
                    <div className={cn(
                      "mt-0.5 h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                      isChecked ? "bg-green-500 border-green-500" : "border-muted-foreground/30"
                    )}>
                      {isChecked && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span className={cn("leading-relaxed", isChecked && "line-through opacity-60")}>
                      {ii + 1}. {item}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <div className="rounded-lg border overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-700 text-white text-sm font-semibold">Weekly Tasks</div>
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-2 font-medium w-28">Day</th>
                <th className="text-left px-4 py-2 font-medium">Tasks</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {WEEKLY.map(w => (
                <tr key={w.day} className="hover:bg-muted/20">
                  <td className="px-4 py-2 font-medium align-top">{w.day}</td>
                  <td className="px-4 py-2">
                    <ul className="space-y-1">
                      {w.tasks.map((t, i) => <li key={i} className="text-muted-foreground">• {t}</li>)}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Button onClick={handleSubmit} disabled={sub}>
          {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
          Submit Completion Record
        </Button>
      </div>
    </div>
  )
}
