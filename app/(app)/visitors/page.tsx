"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_VISITORS } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatDateTime } from "@/lib/utils"
import { UserCheck, Plus, Loader2, Clock } from "lucide-react"
import { toast } from "sonner"

const visitorSchema = z.object({
  visitor_name: z.string().min(1, "Visitor name required"),
  company: z.string().optional(),
  purpose: z.string().min(1, "Purpose required"),
  host_staff: z.string().optional(),
  time_in: z.string().min(1, "Time in required"),
})
type VisitorForm = z.infer<typeof visitorSchema>

export default function VisitorsPage() {
  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const [visitors, setVisitors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dateFilter, setDateFilter] = useState(() => new Date().toISOString().split("T")[0])

  const { register, handleSubmit, reset, formState: { errors } } = useForm<VisitorForm>({
    resolver: zodResolver(visitorSchema),
    defaultValues: { time_in: new Date().toISOString().slice(0, 16) },
  })

  useEffect(() => { if (user) fetchVisitors() }, [user, selectedBranch, dateFilter])

  const fetchVisitors = async () => {
    setLoading(true)
    if (USE_MOCK) {
      const filtered = MOCK_VISITORS.filter((v) => v.time_in.startsWith(dateFilter))
      setVisitors(filtered.length > 0 ? filtered : MOCK_VISITORS)
      setLoading(false); return
    }
    const supabase = createClient()
    let query = supabase.from("visitor_logs").select("*, branches(name), users(name)").gte("time_in", `${dateFilter}T00:00:00`).lte("time_in", `${dateFilter}T23:59:59`).order("time_in", { ascending: false })
    if (user?.role !== "admin") query = query.eq("branch_id", selectedBranch?.id || "")
    const { data } = await query
    setVisitors(data || [])
    setLoading(false)
  }

  const onSubmit = async (data: VisitorForm) => {
    if (!selectedBranch) { toast.error("No branch selected"); return }
    setSaving(true)
    if (USE_MOCK) {
      const newVisitor = { id: `v${Date.now()}`, ...data, branch_id: selectedBranch.id, time_in: new Date(data.time_in).toISOString(), time_out: null, document_url: null, logged_by: user!.id, branches: { name: selectedBranch.name }, users: { name: user?.name } }
      setVisitors((prev) => [newVisitor, ...prev])
      toast.success("Visitor logged"); setShowForm(false); reset(); setSaving(false); return
    }
    const supabase = createClient()
    await supabase.from("visitor_logs").insert({ ...data, branch_id: selectedBranch.id, logged_by: user!.id, time_in: new Date(data.time_in).toISOString() })
    toast.success("Visitor logged"); setShowForm(false); reset(); fetchVisitors(); setSaving(false)
  }

  const signOut = async (id: string) => {
    const timeOut = new Date().toISOString()
    if (USE_MOCK) { setVisitors((prev) => prev.map((v) => v.id === id ? { ...v, time_out: timeOut } : v)); toast.success("Visitor signed out"); return }
    const supabase = createClient()
    await supabase.from("visitor_logs").update({ time_out: timeOut }).eq("id", id)
    toast.success("Visitor signed out"); fetchVisitors()
  }

  return (
    <div>
      <PageHeader title="Visitor Log" description="Record and track all visitors to your branch">
        <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="w-40" />
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Log Visitor</Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          : visitors.length === 0 ? <EmptyState icon={UserCheck} title="No visitors today" description="Log a visitor using the button above."><Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Log Visitor</Button></EmptyState>
          : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Visitor Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Company</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead className="hidden md:table-cell">Host Staff</TableHead>
                  <TableHead>Time In</TableHead>
                  <TableHead>Time Out</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visitors.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.visitor_name}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{v.company || "—"}</TableCell>
                    <TableCell className="text-sm">{v.purpose}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{v.host_staff || "—"}</TableCell>
                    <TableCell className="text-sm">{formatDateTime(v.time_in)}</TableCell>
                    <TableCell className="text-sm">{v.time_out ? formatDateTime(v.time_out) : <span className="text-amber-600 flex items-center gap-1 text-xs"><Clock className="h-3 w-3" /> On site</span>}</TableCell>
                    <TableCell>{!v.time_out && <Button size="sm" variant="outline" onClick={() => signOut(v.id)}>Sign Out</Button>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Log Visitor</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2"><Label>Visitor Name</Label><Input placeholder="Full name" {...register("visitor_name")} />{errors.visitor_name && <p className="text-xs text-destructive">{errors.visitor_name.message}</p>}</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Company</Label><Input placeholder="Company name" {...register("company")} /></div>
              <div className="space-y-2"><Label>Host Staff</Label><Input placeholder="Staff member" {...register("host_staff")} /></div>
            </div>
            <div className="space-y-2"><Label>Purpose of Visit</Label><Input placeholder="e.g. Delivery, Inspection" {...register("purpose")} />{errors.purpose && <p className="text-xs text-destructive">{errors.purpose.message}</p>}</div>
            <div className="space-y-2"><Label>Time In</Label><Input type="datetime-local" {...register("time_in")} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Log Visitor</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
