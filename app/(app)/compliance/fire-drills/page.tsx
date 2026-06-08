"use client"

import { useEffect, useState } from "react"
import { useComplianceLogs } from "@/hooks/useComplianceLogs"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Flame, PenSquare, Store, Clock, Users } from "lucide-react"

export default function FireDrillPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useComplianceLogs('compliance_fire_drills')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("")
  const [drillDate, setDrillDate] = useState("")
  const [conductedBy, setConductedBy] = useState("")
  const [evacTime, setEvacTime] = useState("")
  const [status, setStatus] = useState("Pass")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "")
      setDrillDate(record.drill_date || "")
      setConductedBy(record.conducted_by || "")
      setEvacTime(record.evacuation_time_seconds ? record.evacuation_time_seconds.toString() : "")
      setStatus(record.status || "Pass")
      setNotes(record.notes || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "" : "")
      setDrillDate(new Date().toISOString().split('T')[0])
      setConductedBy(user?.name || "")
      setEvacTime("")
      setStatus("Pass")
      setNotes("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch,
      drill_date: drillDate,
      conducted_by: conductedBy,
      evacuation_time_seconds: evacTime ? parseInt(evacTime) : null,
      status,
      notes
    }
    
    try {
      if (editId) {
        await updateRecord(editId, payload)
      } else {
        await addRecord(payload)
      }
      setModalOpen(false)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this fire drill record?")) {
      await deleteRecord(id)
    }
  }

  const formatEvacTime = (seconds: number | null) => {
    if (!seconds) return '-'
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}m ${s}s`
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Fire Drill Log" 
        description="Record and track mandatory fire evacuation drills across all stores." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Log Fire Drill</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Fire Drill" : "Log Fire Drill"}</DialogTitle>
                <DialogDescription>Record the results of a store evacuation drill.</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch">Store / Branch *</Label>
                    {user?.role === 'admin' ? (
                      <Select value={branch} onValueChange={setBranch} required>
                        <SelectTrigger id="branch">
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          {branches.map(b => (
                            <SelectItem key={b.name} value={b.name} className="capitalize">{b.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input value={branch} disabled className="capitalize" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Drill Date *</Label>
                    <Input id="date" type="date" value={drillDate} onChange={e => setDrillDate(e.target.value)} required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="conducted">Conducted By *</Label>
                  <Input id="conducted" value={conductedBy} onChange={e => setConductedBy(e.target.value)} required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="time">Evac Time (Seconds)</Label>
                    <Input id="time" type="number" min="0" value={evacTime} onChange={e => setEvacTime(e.target.value)} placeholder="e.g. 120" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Result Status *</Label>
                    <Select value={status} onValueChange={setStatus} required>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pass">Pass</SelectItem>
                        <SelectItem value="Needs Improvement">Needs Improvement</SelectItem>
                        <SelectItem value="Fail">Fail</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes / Issues Identified</Label>
                  <Textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Did everyone assemble correctly? Any blocked exits?" />
                </div>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Record"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={4} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Date & Coordinator</th>
                  <th className="px-6 py-3 font-medium">Evacuation Time</th>
                  <th className="px-6 py-3 font-medium">Status & Notes</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center gap-2">
                      <Store className="h-4 w-4 text-muted-foreground" />
                      <span className="capitalize">{row.branch}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium">{new Date(row.drill_date).toLocaleDateString()}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Users className="h-3 w-3" /> {row.conducted_by}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {formatEvacTime(row.evacuation_time_seconds)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={row.status === 'Pass' ? 'success' : row.status === 'Fail' ? 'destructive' : 'warning'} className="mb-1">
                        {row.status === 'Pass' && <Flame className="h-3 w-3 mr-1" />}
                        {row.status}
                      </Badge>
                      {row.notes && <p className="text-xs text-muted-foreground max-w-[250px] truncate" title={row.notes}>{row.notes}</p>}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => openModal(row)}>
                        <PenSquare className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                
                {data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No fire drills logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
