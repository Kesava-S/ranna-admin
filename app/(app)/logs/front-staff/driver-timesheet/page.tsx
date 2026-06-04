"use client"

import { useState, Fragment } from "react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle } from "lucide-react"
import { todayISO } from "@/lib/utils"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

type DayEntry = { in: string; out: string; td: string; th: string }
type DriverRow = { name: string; days: DayEntry[] }

function emptyDay(): DayEntry { return { in: "", out: "", td: "", th: "" } }
function emptyDriver(n: number): DriverRow { return { name: `Driver ${n}`, days: DAYS.map(emptyDay) } }

const SAMPLE = [
  { week: "2026-05-25", branch: "Ranna 2 (Dalston)", driver: "Driver 1", deliveries: 42, hours: 28 },
  { week: "2026-05-25", branch: "Ranna 2 (Dalston)", driver: "Driver 2", deliveries: 38, hours: 25 },
  { week: "2026-05-18", branch: "Ranna 1 (BOW)",     driver: "Driver 1", deliveries: 51, hours: 32 },
]

export default function DriverTimesheetPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [weekBeginning, setWeekBeginning] = useState(todayISO())
  const [branchName, setBranchName] = useState("")
  const [drivers, setDrivers] = useState<DriverRow[]>(() => Array.from({ length: 7 }, (_, i) => emptyDriver(i + 1)))

  function updateDay(dIdx: number, dayIdx: number, field: keyof DayEntry, value: string) {
    setDrivers(prev => prev.map((d, i) => i !== dIdx ? d : {
      ...d,
      days: d.days.map((day, j) => j !== dayIdx ? day : { ...day, [field]: value }),
    }))
  }

  function updateName(dIdx: number, value: string) {
    setDrivers(prev => prev.map((d, i) => i !== dIdx ? d : { ...d, name: value }))
  }

  function totalDeliveries(d: DriverRow) {
    return d.days.reduce((s, day) => s + (parseInt(day.td) || 0), 0)
  }
  function totalHours(d: DriverRow) {
    return d.days.reduce((s, day) => s + (parseFloat(day.th) || 0), 0)
  }

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    drivers.forEach(d => {
      addLog({
        branch: branchName || user?.branch || "Dalston",
        form_type: "Driver Timesheet",
        submitted_by: user?.name ?? "",
        date: weekBeginning,
        data: { driver: d.name, week: weekBeginning, total_deliveries: totalDeliveries(d), total_hours: totalHours(d) },
      })
    })
    toast.success("Driver timesheets submitted")
    setSub(false)
  }

  return (
    <div>
      <PageHeader title="Driver Timesheets" description="Front Staff Logs" />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Driver Timesheet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 mb-6 max-w-md">
              <div className="space-y-1">
                <label className="text-sm font-medium">Week Beginning</label>
                <Input type="date" value={weekBeginning} onChange={e => setWeekBeginning(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Branch</label>
                <Input value={branchName} onChange={e => setBranchName(e.target.value)} placeholder="Branch name" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="border px-2 py-2 text-left font-medium w-28">Driver</th>
                    <th className="border px-2 py-2 text-left font-medium w-12">Row</th>
                    {DAYS.map(d => <th key={d} className="border px-2 py-2 text-center font-medium">{d}</th>)}
                    <th className="border px-2 py-2 text-center font-medium">Weekly<br />Totals</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((driver, dIdx) => (
                    <Fragment key={dIdx}>
                      <tr key={`${dIdx}-a`} className="border-t-2 border-border">
                        <td rowSpan={2} className="border px-2 py-1 align-middle">
                          <Input
                            className="h-7 text-xs"
                            value={driver.name}
                            onChange={e => updateName(dIdx, e.target.value)}
                          />
                        </td>
                        <td className="border px-2 py-1 text-center text-muted-foreground">
                          <div className="text-[10px]">In</div>
                          <div className="text-[10px]">Out</div>
                        </td>
                        {driver.days.map((day, dayIdx) => (
                          <td key={dayIdx} className="border px-1 py-1">
                            <Input className="h-6 text-[10px] mb-0.5 px-1" type="time" value={day.in} onChange={e => updateDay(dIdx, dayIdx, "in", e.target.value)} />
                            <Input className="h-6 text-[10px] px-1" type="time" value={day.out} onChange={e => updateDay(dIdx, dayIdx, "out", e.target.value)} />
                          </td>
                        ))}
                        <td rowSpan={2} className="border px-2 py-1 align-middle text-center">
                          <div className="text-[10px] text-muted-foreground">TD</div>
                          <div className="font-semibold">{totalDeliveries(driver)}</div>
                          <div className="text-[10px] text-muted-foreground mt-1">TH</div>
                          <div className="font-semibold">{totalHours(driver).toFixed(1)}</div>
                        </td>
                      </tr>
                      <tr key={`${dIdx}-b`}>
                        <td className="border px-2 py-1 text-center text-muted-foreground">
                          <div className="text-[10px]">TD</div>
                          <div className="text-[10px]">TH</div>
                        </td>
                        {driver.days.map((day, dayIdx) => (
                          <td key={dayIdx} className="border px-1 py-1">
                            <Input className="h-6 text-[10px] mb-0.5 px-1" type="number" placeholder="0" value={day.td} onChange={e => updateDay(dIdx, dayIdx, "td", e.target.value)} />
                            <Input className="h-6 text-[10px] px-1" type="number" placeholder="0.0" step="0.5" value={day.th} onChange={e => updateDay(dIdx, dayIdx, "th", e.target.value)} />
                          </td>
                        ))}
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <Button onClick={handleSubmit} disabled={sub} className="mt-4">
              {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
              Submit Timesheets
            </Button>
          </CardContent>
        </Card>

        <div>
          <h3 className="text-sm font-semibold mb-3">Recent Submissions</h3>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Week</th>
                  <th className="text-left px-4 py-2 font-medium">Branch</th>
                  <th className="text-left px-4 py-2 font-medium">Driver</th>
                  <th className="text-left px-4 py-2 font-medium">Total Deliveries</th>
                  <th className="text-left px-4 py-2 font-medium">Total Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {SAMPLE.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    <td className="px-4 py-2">{row.week}</td>
                    <td className="px-4 py-2">{row.branch}</td>
                    <td className="px-4 py-2">{row.driver}</td>
                    <td className="px-4 py-2">{row.deliveries}</td>
                    <td className="px-4 py-2">{row.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
