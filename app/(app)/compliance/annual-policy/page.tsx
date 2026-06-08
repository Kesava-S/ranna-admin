"use client"

import { useEffect, useState } from "react"
import { useComplianceLogs } from "@/hooks/useComplianceLogs"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Scale, PenSquare, FileText, ExternalLink, CalendarDays, CheckCircle, AlertTriangle } from "lucide-react"

export default function AnnualPolicyPage() {
  const { user } = useAuth()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useComplianceLogs('compliance_policies')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [policyName, setPolicyName] = useState("")
  const [lastReviewed, setLastReviewed] = useState("")
  const [nextReview, setNextReview] = useState("")
  const [reviewedBy, setReviewedBy] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [status, setStatus] = useState("Compliant")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setPolicyName(record.policy_name || "")
      setLastReviewed(record.last_reviewed_date || "")
      setNextReview(record.next_review_date || "")
      setReviewedBy(record.reviewed_by || "")
      setDocumentUrl(record.document_url || "")
      setStatus(record.status || "Compliant")
    } else {
      setEditId(null)
      setPolicyName("")
      setLastReviewed(new Date().toISOString().split('T')[0])
      
      const nextYear = new Date()
      nextYear.setFullYear(nextYear.getFullYear() + 1)
      setNextReview(nextYear.toISOString().split('T')[0])
      
      setReviewedBy(user?.name || "")
      setDocumentUrl("")
      setStatus("Compliant")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      policy_name: policyName,
      last_reviewed_date: lastReviewed || null,
      next_review_date: nextReview,
      reviewed_by: reviewedBy,
      document_url: documentUrl,
      status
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
    if (confirm("Are you sure you want to delete this policy record?")) {
      await deleteRecord(id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Annual Policy Review" 
        description="Track company-wide health, safety, and operational policies." 
      >
        {user?.role === 'admin' && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Policy</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{editId ? "Edit Policy" : "Add Policy"}</DialogTitle>
                  <DialogDescription>Track a company policy and its review cycle.</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Policy Name *</Label>
                    <Input id="name" value={policyName} onChange={e => setPolicyName(e.target.value)} placeholder="e.g. Health & Safety Policy" required />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="last">Last Reviewed Date</Label>
                      <Input id="last" type="date" value={lastReviewed} onChange={e => setLastReviewed(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="next">Next Review Due *</Label>
                      <Input id="next" type="date" value={nextReview} onChange={e => setNextReview(e.target.value)} required />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="reviewer">Reviewed By</Label>
                      <Input id="reviewer" value={reviewedBy} onChange={e => setReviewedBy(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status *</Label>
                      <Select value={status} onValueChange={setStatus} required>
                        <SelectTrigger id="status">
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Compliant">Compliant</SelectItem>
                          <SelectItem value="Action Required">Action Required</SelectItem>
                          <SelectItem value="Overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="url">Document URL (Google Docs / Drive Link)</Label>
                    <Input id="url" type="url" value={documentUrl} onChange={e => setDocumentUrl(e.target.value)} placeholder="https://..." />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Policy"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={4} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Policy Name</th>
                  <th className="px-6 py-3 font-medium">Review Cycle</th>
                  <th className="px-6 py-3 font-medium">Reviewer</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  {user?.role === 'admin' && <th className="px-6 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Scale className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{row.policy_name}</p>
                          {row.document_url && (
                            <a href={row.document_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 mt-0.5">
                              <FileText className="h-3 w-3" /> View Document <ExternalLink className="h-2 w-2" />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {row.last_reviewed_date && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Last: {new Date(row.last_reviewed_date).toLocaleDateString()}
                          </p>
                        )}
                        <p className={`text-xs font-medium flex items-center gap-1 ${new Date(row.next_review_date) < new Date() ? 'text-red-500' : 'text-foreground'}`}>
                          <CalendarDays className="h-3 w-3" /> Due: {new Date(row.next_review_date).toLocaleDateString()}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {row.reviewed_by || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={row.status === 'Compliant' ? 'success' : row.status === 'Overdue' ? 'destructive' : 'warning'}>
                        {row.status === 'Overdue' && <AlertTriangle className="h-3 w-3 mr-1" />}
                        {row.status}
                      </Badge>
                    </td>
                    {user?.role === 'admin' && (
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button variant="ghost" size="sm" onClick={() => openModal(row)}>
                          <PenSquare className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
                
                {data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No policies have been tracked yet.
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
