"use client"

import { useState } from "react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle } from "lucide-react"
import { todayISO } from "@/lib/utils"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

type RotaRow = { role: string; staffName: string; days: string[]; comment: string }

function emptyRow(role: string): RotaRow {
  return { role, staffName: "", days: Array(7).fill(""), comment: "" }
}

const RESTAURANT_ROLES = [
  "Manager", "Head Chef", "2nd Chef", "Tandoori", "Cook", "Cook Assistance",
  "Assistance Manager", "Driver 1", "Driver 2", "Driver 3", "Driver 4", "Other", "Other", "Other",
]
const CAFE_ROLES = [
  "Manager", "Kitchen Staff 1", "Kitchen Staff 2", "Front Staff 1", "Front Staff 2",
  "Other", "Other", "Other",
]
const SHISHA_ROLES = ["Front Staff 1", "Front Staff 2", "Other", "Other"]

const DRIVER_ROLES = new Set(["Driver 1", "Driver 2", "Driver 3", "Driver 4"])

function RotaTable({ rows, setRows }: { rows: RotaRow[]; setRows: (r: RotaRow[]) => void }) {
  function update(i: number, field: keyof RotaRow, value: string | string[]) {
    setRows(rows.map((r, idx) => idx !== i ? r : { ...r, [field]: value }))
  }
  function updateDay(i: number, dayIdx: number, value: string) {
    const days = [...rows[i].days]
    days[dayIdx] = value
    update(i, "days", days)
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-muted/50">
            <th className="border px-2 py-2 text-left font-medium w-32">Position</th>
            <th className="border px-2 py-2 text-left font-medium w-32">Staff Name</th>
            {DAYS.map(d => <th key={d} className="border px-2 py-2 text-center font-medium w-20">{d}</th>)}
            <th className="border px-2 py-2 text-left font-medium w-28">Comment</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-muted/20">
              <td className="border px-2 py-1">
                <span className="inline-block bg-muted rounded px-2 py-0.5 text-xs font-medium">{row.role}</span>
              </td>
              <td className="border px-2 py-1">
                <Input className="h-7 text-xs" value={row.staffName} onChange={e => update(i, "staffName", e.target.value)} placeholder="Name" />
              </td>
              {row.days.map((d, dayIdx) => (
                <td key={dayIdx} className="border px-1 py-1">
                  <Input
                    className="h-7 text-xs text-center px-1"
                    value={d}
                    onChange={e => updateDay(i, dayIdx, e.target.value)}
                    placeholder={DRIVER_ROLES.has(row.role) ? "e.g. 6pm–10pm" : "H=Holiday"}
                  />
                </td>
              ))}
              <td className="border px-2 py-1">
                <Input className="h-7 text-xs" value={row.comment} onChange={e => update(i, "comment", e.target.value)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RotaSection({ tabKey, roles, formType }: { tabKey: string; roles: string[]; formType: string }) {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [branchName, setBranchName] = useState("")
  const [fromDate, setFromDate] = useState(todayISO())
  const [toDate, setToDate] = useState(todayISO())
  const [notes, setNotes] = useState("")
  const [rows, setRows] = useState<RotaRow[]>(() => roles.map(emptyRow))

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: branchName || user?.branch || "Dalston",
      form_type: formType,
      submitted_by: user?.name ?? "",
      date: fromDate,
      data: { branchName, fromDate, toDate, notes, rows },
    })
    toast.success("Staff rota submitted")
    setSub(false)
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Weekly Staff Rota</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3 max-w-2xl">
          <div className="space-y-1">
            <Label>Branch Name</Label>
            <Input value={branchName} onChange={e => setBranchName(e.target.value)} placeholder="Branch name" />
          </div>
          <div className="space-y-1">
            <Label>From</Label>
            <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>To</Label>
            <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
          </div>
        </div>
        <RotaTable rows={rows} setRows={setRows} />
        <div className="space-y-1">
          <Label>Issues / Notes</Label>
          <Textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any issues or notes for this week..." />
        </div>
        <Button onClick={handleSubmit} disabled={sub}>
          {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
          Submit Rota
        </Button>
      </CardContent>
    </Card>
  )
}

export default function StaffRotaPage() {
  return (
    <div>
      <PageHeader title="Weekly Staff Rota" description="Front Staff Logs" />
      <Tabs defaultValue="restaurant">
        <TabsList className="mb-4">
          <TabsTrigger value="restaurant">Restaurant</TabsTrigger>
          <TabsTrigger value="cafe">Café</TabsTrigger>
          <TabsTrigger value="shisha">Shisha</TabsTrigger>
        </TabsList>
        <TabsContent value="restaurant">
          <RotaSection tabKey="restaurant" roles={RESTAURANT_ROLES} formType="Staff Rota (Restaurant)" />
        </TabsContent>
        <TabsContent value="cafe">
          <RotaSection tabKey="cafe" roles={CAFE_ROLES} formType="Staff Rota (Café)" />
        </TabsContent>
        <TabsContent value="shisha">
          <RotaSection tabKey="shisha" roles={SHISHA_ROLES} formType="Staff Rota (Shisha)" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
