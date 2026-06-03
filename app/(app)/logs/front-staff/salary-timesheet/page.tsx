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

type RestaurantRow = {
  position: string
  staffName: string
  daysWorked: string
  hoursWorked: string
  delivery: string
  comment: string
  totalWage: string
}

type ExtendedRow = RestaurantRow & { paidHoliday: string }

const RESTAURANT_POSITIONS = [
  "Branch Manager",
  "Head Chef",
  "2nd Chef / 1st Cook",
  "Tandoori",
  "2nd Cook",
  "Potter / 3rd Cook",
  "Other Kitchen Staff",
  "Front staff / Driver 1",
  "Front staff / Driver 2",
  "Front staff / Driver 3",
  "Front staff / Driver 4",
  "Front staff / Driver 5",
  "Other",
  "Other",
]

const CAFE_POSITIONS = [
  "Branch Manager",
  "Head Chef",
  "Kitchen Staff 1",
  "Kitchen Staff 2",
  "Other Kitchen Staff",
  "Front staff 1",
  "Front Staff 2",
  "Front staff 3",
  "Other",
]

const SHISHA_POSITIONS = [
  "Front staff 1",
  "Front Staff 2",
  "Front staff 3",
  "Other",
  "Other",
]

function emptyRestaurantRow(position: string): RestaurantRow {
  return { position, staffName: "", daysWorked: "", hoursWorked: "", delivery: "", comment: "", totalWage: "" }
}

function emptyExtendedRow(position: string): ExtendedRow {
  return { position, staffName: "", daysWorked: "", paidHoliday: "", hoursWorked: "", delivery: "", comment: "", totalWage: "" }
}

function RestaurantTable({ rows, setRows }: { rows: RestaurantRow[]; setRows: (r: RestaurantRow[]) => void }) {
  function update(i: number, field: keyof RestaurantRow, value: string) {
    setRows(rows.map((r, idx) => idx !== i ? r : { ...r, [field]: value }))
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-muted/50">
            <th className="border px-2 py-2 text-left font-medium">Staff Name</th>
            <th className="border px-2 py-2 text-left font-medium w-36">Position</th>
            <th className="border px-2 py-2 text-center font-medium w-20">Days Worked</th>
            <th className="border px-2 py-2 text-center font-medium w-20">Hours Worked</th>
            <th className="border px-2 py-2 text-center font-medium w-24">Delivery (£)</th>
            <th className="border px-2 py-2 text-left font-medium w-32">Comment</th>
            <th className="border px-2 py-2 text-center font-medium w-24">Total Wage (£)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-muted/20">
              <td className="border px-2 py-1">
                <Input className="h-7 text-xs" value={row.staffName} onChange={e => update(i, "staffName", e.target.value)} placeholder="Name" />
              </td>
              <td className="border px-2 py-1">
                <span className="inline-block bg-muted rounded px-2 py-0.5 text-xs font-medium">{row.position}</span>
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" type="number" value={row.daysWorked} onChange={e => update(i, "daysWorked", e.target.value)} placeholder="0" />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" type="number" value={row.hoursWorked} onChange={e => update(i, "hoursWorked", e.target.value)} placeholder="0" />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" value={row.delivery} onChange={e => update(i, "delivery", e.target.value)} placeholder="0.00" />
              </td>
              <td className="border px-2 py-1">
                <Input className="h-7 text-xs" value={row.comment} onChange={e => update(i, "comment", e.target.value)} />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" value={row.totalWage} onChange={e => update(i, "totalWage", e.target.value)} placeholder="0.00" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ExtendedTable({ rows, setRows }: { rows: ExtendedRow[]; setRows: (r: ExtendedRow[]) => void }) {
  function update(i: number, field: keyof ExtendedRow, value: string) {
    setRows(rows.map((r, idx) => idx !== i ? r : { ...r, [field]: value }))
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-muted/50">
            <th className="border px-2 py-2 text-left font-medium">Staff Name</th>
            <th className="border px-2 py-2 text-left font-medium w-36">Position</th>
            <th className="border px-2 py-2 text-center font-medium w-20">Days Worked</th>
            <th className="border px-2 py-2 text-center font-medium w-24">Paid Holiday</th>
            <th className="border px-2 py-2 text-center font-medium w-20">Hours Worked</th>
            <th className="border px-2 py-2 text-center font-medium w-24">Delivery (£)</th>
            <th className="border px-2 py-2 text-left font-medium w-32">Comment</th>
            <th className="border px-2 py-2 text-center font-medium w-24">Total Wage (£)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-muted/20">
              <td className="border px-2 py-1">
                <Input className="h-7 text-xs" value={row.staffName} onChange={e => update(i, "staffName", e.target.value)} placeholder="Name" />
              </td>
              <td className="border px-2 py-1">
                <span className="inline-block bg-muted rounded px-2 py-0.5 text-xs font-medium">{row.position}</span>
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" type="number" value={row.daysWorked} onChange={e => update(i, "daysWorked", e.target.value)} placeholder="0" />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" value={row.paidHoliday} onChange={e => update(i, "paidHoliday", e.target.value)} placeholder="0" />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" type="number" value={row.hoursWorked} onChange={e => update(i, "hoursWorked", e.target.value)} placeholder="0" />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" value={row.delivery} onChange={e => update(i, "delivery", e.target.value)} placeholder="0.00" />
              </td>
              <td className="border px-2 py-1">
                <Input className="h-7 text-xs" value={row.comment} onChange={e => update(i, "comment", e.target.value)} />
              </td>
              <td className="border px-1 py-1">
                <Input className="h-7 text-xs text-center px-1" value={row.totalWage} onChange={e => update(i, "totalWage", e.target.value)} placeholder="0.00" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RestaurantSection() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [fromDate, setFromDate] = useState(todayISO())
  const [toDate, setToDate] = useState(todayISO())
  const [notes, setNotes] = useState("")
  const [rows, setRows] = useState<RestaurantRow[]>(() => RESTAURANT_POSITIONS.map(emptyRestaurantRow))

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Salary Timesheet (Restaurant)",
      submitted_by: user?.name ?? "",
      date: fromDate,
      data: { fromDate, toDate, notes, rows },
    })
    toast.success("Salary timesheet submitted")
    setSub(false)
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Salary Timesheet — Restaurant</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <div className="space-y-1"><Label>Week From</Label><Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></div>
          <div className="space-y-1"><Label>To</Label><Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} /></div>
        </div>
        <RestaurantTable rows={rows} setRows={setRows} />
        <div className="space-y-1">
          <Label>Issues / Notes</Label>
          <Textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any issues or notes..." />
        </div>
        <Button onClick={handleSubmit} disabled={sub}>
          {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
          Submit Timesheet
        </Button>
      </CardContent>
    </Card>
  )
}

function CafeSection() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [fromDate, setFromDate] = useState(todayISO())
  const [toDate, setToDate] = useState(todayISO())
  const [notes, setNotes] = useState("")
  const [rows, setRows] = useState<ExtendedRow[]>(() => CAFE_POSITIONS.map(emptyExtendedRow))

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Salary Timesheet (Café)",
      submitted_by: user?.name ?? "",
      date: fromDate,
      data: { fromDate, toDate, notes, rows },
    })
    toast.success("Salary timesheet submitted")
    setSub(false)
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Salary Timesheet — Café</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <div className="space-y-1"><Label>Week From</Label><Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></div>
          <div className="space-y-1"><Label>To</Label><Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} /></div>
        </div>
        <ExtendedTable rows={rows} setRows={setRows} />
        <div className="space-y-1">
          <Label>Issues / Notes</Label>
          <Textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any issues or notes..." />
        </div>
        <Button onClick={handleSubmit} disabled={sub}>
          {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
          Submit Timesheet
        </Button>
      </CardContent>
    </Card>
  )
}

function ShishaSection() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [fromDate, setFromDate] = useState(todayISO())
  const [toDate, setToDate] = useState(todayISO())
  const [notes, setNotes] = useState("")
  const [rows, setRows] = useState<ExtendedRow[]>(() => SHISHA_POSITIONS.map(emptyExtendedRow))

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Salary Timesheet (Shisha)",
      submitted_by: user?.name ?? "",
      date: fromDate,
      data: { fromDate, toDate, notes, rows },
    })
    toast.success("Salary timesheet submitted")
    setSub(false)
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Salary Timesheet — Shisha</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <div className="space-y-1"><Label>Week From</Label><Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></div>
          <div className="space-y-1"><Label>To</Label><Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} /></div>
        </div>
        <ExtendedTable rows={rows} setRows={setRows} />
        <div className="space-y-1">
          <Label>Issues / Notes</Label>
          <Textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any issues or notes..." />
        </div>
        <Button onClick={handleSubmit} disabled={sub}>
          {sub ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
          Submit Timesheet
        </Button>
      </CardContent>
    </Card>
  )
}

export default function SalaryTimesheetPage() {
  return (
    <div>
      <PageHeader title="Salary Timesheet" description="Front Staff Logs" />
      <Tabs defaultValue="restaurant">
        <TabsList className="mb-4">
          <TabsTrigger value="restaurant">Restaurant</TabsTrigger>
          <TabsTrigger value="cafe">Café</TabsTrigger>
          <TabsTrigger value="shisha">Shisha</TabsTrigger>
        </TabsList>
        <TabsContent value="restaurant"><RestaurantSection /></TabsContent>
        <TabsContent value="cafe"><CafeSection /></TabsContent>
        <TabsContent value="shisha"><ShishaSection /></TabsContent>
      </Tabs>
    </div>
  )
}
