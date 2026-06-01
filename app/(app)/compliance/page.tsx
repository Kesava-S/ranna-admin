"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_COMPLIANCE } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { ComplianceStatusBadge } from "@/components/shared/StatusBadge"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatDate } from "@/lib/utils"
import { ShieldCheck, CheckCircle, RefreshCw } from "lucide-react"
import { toast } from "sonner"

export default function CompliancePage() {
  const { user } = useAuth()
  const { selectedBranch, branches } = useBranch()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any | null>(null)
  const [notes, setNotes] = useState("")
  const [nextReview, setNextReview] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterBranch, setFilterBranch] = useState("all")
  const [saving, setSaving] = useState(false)

  useEffect(() => { if (user) fetchItems() }, [user, selectedBranch, filterBranch])

  const fetchItems = async () => {
    setLoading(true)
    if (USE_MOCK) { setItems(MOCK_COMPLIANCE); setLoading(false); return }
    const supabase = createClient()
    let query = supabase.from("compliance_items").select("*, documents(title, category, expiry_date), branches(name)").order("status", { ascending: false })
    if (user?.role !== "admin") query = query.eq("branch_id", selectedBranch?.id || "")
    else if (filterBranch !== "all") query = query.eq("branch_id", filterBranch)
    const { data } = await query
    setItems(data || [])
    setLoading(false)
  }

  const markRenewed = async () => {
    if (!selected) return
    setSaving(true)
    if (USE_MOCK) {
      setItems((prev) => prev.map((i) => i.id === selected.id ? { ...i, status: "compliant", last_reviewed: new Date().toISOString().split("T")[0], next_review: nextReview || i.next_review, notes: notes || i.notes } : i))
      toast.success("Compliance item marked as reviewed")
      setSelected(null); setNotes(""); setNextReview(""); setSaving(false); return
    }
    const supabase = createClient()
    await supabase.from("compliance_items").update({ status: "compliant", last_reviewed: new Date().toISOString().split("T")[0], next_review: nextReview || null, notes: notes || null }).eq("id", selected.id)
    toast.success("Compliance item marked as reviewed")
    setSelected(null); setNotes(""); setNextReview(""); fetchItems(); setSaving(false)
  }

  const filtered = items.filter((i) => filterStatus === "all" || i.status === filterStatus)
  const statusCounts = { all: items.length, compliant: items.filter((i) => i.status === "compliant").length, due_soon: items.filter((i) => i.status === "due_soon").length, overdue: items.filter((i) => i.status === "overdue").length }

  return (
    <div>
      <PageHeader title="Compliance Tracker" description="Monitor and manage compliance status across all branches" />
      <div className="flex flex-wrap gap-2 mb-4">
        {(["all", "compliant", "due_soon", "overdue"] as const).map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filterStatus === s ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-accent"}`}>
            {s === "all" ? "All" : s === "due_soon" ? "Due Soon" : s.charAt(0).toUpperCase() + s.slice(1)}
            <span className="ml-1.5 text-xs opacity-70">({statusCounts[s]})</span>
          </button>
        ))}
        {user?.role === "admin" && (
          <Select value={filterBranch} onValueChange={(v) => { setFilterBranch(v) }}>
            <SelectTrigger className="w-44 h-8 text-sm ml-auto"><SelectValue placeholder="All Branches" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          : filtered.length === 0 ? <EmptyState icon={ShieldCheck} title="No compliance items" description="Compliance items are created when documents with expiry dates are uploaded." />
          : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead className="hidden sm:table-cell">Category</TableHead>
                  <TableHead className="hidden md:table-cell">Branch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Last Reviewed</TableHead>
                  <TableHead className="hidden lg:table-cell">Next Review</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.documents?.title || "—"}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{item.documents?.category || "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{item.branches?.name || "—"}</TableCell>
                    <TableCell><ComplianceStatusBadge status={item.status} /></TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">{formatDate(item.last_reviewed)}</TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">{formatDate(item.next_review)}</TableCell>
                    <TableCell>
                      {user?.role !== "staff" && (
                        <Button size="sm" variant="outline" onClick={() => { setSelected(item); setNotes(item.notes || ""); setNextReview(item.next_review || "") }}>
                          <CheckCircle className="h-3.5 w-3.5 mr-1" /> Review
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Mark as Reviewed — {selected?.documents?.title}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Next Review Date</Label><Input type="date" value={nextReview} onChange={(e) => setNextReview(e.target.value)} /></div>
            <div className="space-y-2"><Label>Notes</Label><Textarea placeholder="Add any notes..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={markRenewed} disabled={saving}>{saving && <RefreshCw className="h-4 w-4 animate-spin" />} Mark as Compliant</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
