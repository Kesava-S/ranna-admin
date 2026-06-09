"use client"

import { useState, useMemo } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

// 0=Mon … 6=Sun; null = day off
const ROTA_SHIFTS: Record<number, { start: string; end: string; branch: string; role: string } | null> = {
  0: { start: "10:00", end: "18:00", branch: "Ranna 2 (Dalston)", role: "Front of House" },
  1: null,
  2: { start: "12:00", end: "20:00", branch: "Ranna 2 (Dalston)", role: "Front of House" },
  3: { start: "10:00", end: "18:00", branch: "Ranna 2 (Dalston)", role: "Front of House" },
  4: null,
  5: { start: "09:00", end: "17:00", branch: "Ranna 2 (Dalston)", role: "Front of House" },
  6: { start: "11:00", end: "19:00", branch: "Ranna 2 (Dalston)", role: "Front of House" },
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function getWeekDates(offset: number): Date[] {
  const now = new Date()
  const dow = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (dow === 0 ? 6 : dow - 1) + offset * 7)
  monday.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

function isToday(d: Date): boolean {
  const now = new Date()
  return d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
}

function fmtWeekRange(dates: Date[]): string {
  return `${fmtDate(dates[0])} – ${fmtDate(dates[6])}`
}

export default function MyRotaPage() {
  const [weekOffset, setWeekOffset] = useState(0)
  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset])

  const shifts = Object.values(ROTA_SHIFTS).filter(Boolean)
  const totalHours = shifts.reduce((acc, s) => {
    const [sh, sm] = s!.start.split(":").map(Number)
    const [eh, em] = s!.end.split(":").map(Number)
    return acc + (eh * 60 + em - sh * 60 - sm) / 60
  }, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Rota"
        description="Your weekly shift schedule assigned by your manager."
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{shifts.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Shifts this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{totalHours}h</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total hours</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{7 - shifts.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Days off</p>
          </CardContent>
        </Card>
      </div>

      {/* Week navigator */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => setWeekOffset((o) => o - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <p className="text-sm font-medium">{fmtWeekRange(weekDates)}</p>
        <Button variant="outline" size="sm" onClick={() => setWeekOffset((o) => o + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Shift table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Day</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Shift</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {weekDates.map((date, idx) => {
              const shift = ROTA_SHIFTS[idx]
              const today = isToday(date)
              return (
                <TableRow key={idx} className={today ? "bg-primary/5" : undefined}>
                  <TableCell className="font-medium">
                    <span className={cn("text-sm", today && "text-primary font-semibold")}>
                      {DAY_NAMES[idx]}
                      {today && (
                        <span className="ml-1.5 text-[0.625rem] bg-primary text-white rounded px-1 py-0.5">
                          Today
                        </span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{fmtDate(date)}</TableCell>
                  <TableCell className="text-sm">
                    {shift
                      ? `${shift.start} – ${shift.end}`
                      : <span className="text-muted-foreground italic">Day Off</span>}
                  </TableCell>
                  <TableCell className="text-sm">{shift?.branch ?? "—"}</TableCell>
                  <TableCell className="text-sm">{shift?.role ?? "—"}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
