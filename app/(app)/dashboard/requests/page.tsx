"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

type RequestType   = "Leave" | "Shift Swap" | "Permission" | "Other"
type RequestStatus = "Pending" | "Approved" | "Rejected"

interface StaffRequest {
  id: string
  type: RequestType
  dateRange: string
  notes: string
  status: RequestStatus
  submittedAt: string
}

const INITIAL_REQUESTS: StaffRequest[] = [
  {
    id: "req-1",
    type: "Leave",
    dateRange: "15 Jun 2026 – 20 Jun 2026",
    notes: "Summer holiday",
    status: "Pending",
    submittedAt: "05 Jun 2026",
  },
  {
    id: "req-2",
    type: "Shift Swap",
    dateRange: "10 Jun 2026",
    notes: "Swapping shift with Jamie Davis on Wednesday",
    status: "Approved",
    submittedAt: "03 Jun 2026",
  },
  {
    id: "req-3",
    type: "Permission",
    dateRange: "05 Jun 2026",
    notes: "Early leave for medical appointment",
    status: "Rejected",
    submittedAt: "01 Jun 2026",
  },
]

const STATUS_STYLES: Record<RequestStatus, string> = {
  Pending:  "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-red-50 text-red-600 border-red-200",
}

export default function RequestsPage() {
  const [requests, setRequests]   = useState<StaffRequest[]>(INITIAL_REQUESTS)
  const [open, setOpen]           = useState(false)
  const [type, setType]           = useState<RequestType>("Leave")
  const [dateFrom, setDateFrom]   = useState("")
  const [dateTo, setDateTo]       = useState("")
  const [notes, setNotes]         = useState("")

  function handleSubmit() {
    if (!dateFrom || !notes.trim()) return
    const fmt = (s: string) =>
      new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    const range = dateTo && dateTo !== dateFrom ? `${fmt(dateFrom)} – ${fmt(dateTo)}` : fmt(dateFrom)

    setRequests((prev) => [
      {
        id: `req-${Date.now()}`,
        type,
        dateRange: range,
        notes: notes.trim(),
        status: "Pending",
        submittedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      },
      ...prev,
    ])
    setOpen(false)
    setType("Leave")
    setDateFrom("")
    setDateTo("")
    setNotes("")
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Requests"
        description="Submit and track your leave, shift swap, and permission requests."
      >
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Request
        </Button>
      </PageHeader>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Date / Period</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                  No requests submitted yet.
                </TableCell>
              </TableRow>
            ) : (
              requests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-sm">{r.type}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.dateRange}</TableCell>
                  <TableCell className="text-sm max-w-[220px] truncate">{r.notes}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.submittedAt}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-xs", STATUS_STYLES[r.status])}>
                      {r.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* New Request Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Request Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as RequestType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Leave">Leave</SelectItem>
                  <SelectItem value="Shift Swap">Shift Swap</SelectItem>
                  <SelectItem value="Permission">Permission</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>From Date</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>
                  To Date{" "}
                  <span className="text-muted-foreground text-xs">(optional)</span>
                </Label>
                <Input
                  type="date"
                  value={dateTo}
                  min={dateFrom}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes / Reason</Label>
              <Textarea
                placeholder="Describe your request..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!dateFrom || !notes.trim()}>
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
