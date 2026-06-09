"use client"

import { useEffect, useState } from "react"
import { useRecruitment, RECRUITMENT_DOC_TYPES, type RecruitmentRecord } from "@/hooks/useHR"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { toast } from "sonner"
import {
  Plus, FileText, ExternalLink, Trash2, Search, UploadCloud,
  Briefcase, ClipboardList, MessageSquare, FileCheck, FileInput,
} from "lucide-react"

const DOC_TYPE_ICONS: Record<string, React.ElementType> = {
  'Job Advertisement': Briefcase,
  'Job Description': ClipboardList,
  'Interview Questions': MessageSquare,
  'Offer Letter': FileCheck,
  'Job Application Form': FileInput,
}

const STATUS_COLORS: Record<string, string> = {
  'Draft': 'bg-slate-100 text-slate-700 border-slate-200',
  'Active': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Archived': 'bg-amber-50 text-amber-700 border-amber-200',
}

export default function RecruitmentPage() {
  const { user } = useAuth()
  const { records, loading, fetchRecords, addRecord, deleteRecord } = useRecruitment()

  const [activeTab, setActiveTab] = useState('Job Advertisement')
  const [search, setSearch] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<RecruitmentRecord | null>(null)

  // Form state
  const [form, setForm] = useState({
    job_title: "",
    status: "Draft",
    notes: "",
    branch: "all",
    file_url: "",
    file_key: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // File upload states
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploadingFile, setIsUploadingFile] = useState(false)

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  const filteredRecords = records.filter(r => {
    const matchesType = r.document_type === activeTab
    const matchesSearch = !search || r.job_title.toLowerCase().includes(search.toLowerCase())
    return matchesType && matchesSearch
  })

  const performUpload = async (file: File) => {
    if (!user) {
      setError("You must be logged in to upload files.")
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB.")
      return
    }
    setIsUploadingFile(true)
    setError(null)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const xhr = new XMLHttpRequest()
      xhr.open("POST", "/api/documents/upload")

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setUploadProgress(Math.round((event.loaded / event.total) * 100))
        }
      }

      const responsePromise = new Promise<{ url: string; key: string }>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try { resolve(JSON.parse(xhr.responseText)) }
            catch { reject(new Error("Failed to parse response")) }
          } else {
            try { reject(new Error(JSON.parse(xhr.responseText).error || "Upload failed")) }
            catch { reject(new Error(`Upload failed with status ${xhr.status}`)) }
          }
        }
        xhr.onerror = () => reject(new Error("Network error during upload"))
      })

      xhr.send(formData)
      const result = await responsePromise
      setForm(f => ({ ...f, file_url: result.url, file_key: result.key }))
      setSelectedFile(file)

      if (!form.job_title) {
        const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
        setForm(f => ({ ...f, job_title: nameWithoutExt.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) }))
      }
    } catch (err: any) {
      setError(err.message || "Failed to upload file")
      setSelectedFile(null)
    } finally {
      setIsUploadingFile(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files?.[0]) performUpload(e.dataTransfer.files[0])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.job_title) {
      setError("Please enter a job title.")
      return
    }
    setSubmitting(true)
    setError(null)

    try {
      await addRecord({
        job_title: form.job_title,
        document_type: activeTab,
        file_url: form.file_url || null,
        file_key: form.file_key || null,
        status: form.status,
        notes: form.notes || null,
        branch: form.branch === "all" ? null : form.branch,
      })
      toast.success(`${activeTab} added`)
      setModalOpen(false)
      resetForm()
    } catch (err: any) {
      // Clean up R2 file if metadata save failed
      if (form.file_key) {
        try {
          await fetch('/api/documents/delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: form.file_key })
          })
        } catch {}
        setForm(f => ({ ...f, file_url: "", file_key: "" }))
        setSelectedFile(null)
      }
      setError(err.message || "Failed to save")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteRecord(deleteTarget.id)
      toast.success("Record deleted")
    } catch (err: any) {
      toast.error(err.message || "Failed to delete")
    }
    setDeleteTarget(null)
  }

  const resetForm = () => {
    setForm({ job_title: "", status: "Draft", notes: "", branch: "all", file_url: "", file_key: "" })
    setSelectedFile(null)
    setError(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Recruitment" description="Manage job advertisements, descriptions, interview questions, offer letters, and application forms.">
        <Button onClick={() => { resetForm(); setModalOpen(true) }}>
          <Plus className="h-4 w-4 mr-2" /> Add {activeTab}
        </Button>
      </PageHeader>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {RECRUITMENT_DOC_TYPES.map(type => {
          const count = records.filter(r => r.document_type === type).length
          const Icon = DOC_TYPE_ICONS[type] || FileText
          return (
            <Card key={type} className={`cursor-pointer transition-all ${activeTab === type ? 'ring-2 ring-primary shadow-sm' : 'hover:shadow-sm'}`} onClick={() => setActiveTab(type)}>
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${activeTab === type ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-bold">{count}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight truncate">{type.replace('Job ', '')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Table */}
      <Card>
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center bg-muted/5">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search job titles..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="ml-auto">
            <TabsList className="h-auto flex-wrap gap-1">
              {RECRUITMENT_DOC_TYPES.map(type => (
                <TabsTrigger key={type} value={type} className="text-xs px-2.5 py-1">
                  {type.replace('Job ', '').replace(' Form', '')}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Job Title</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Date Added</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRecords.map(r => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <FileText className="h-4 w-4" />
                        </div>
                        <span className="font-medium">{r.job_title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{r.branch || "All Branches"}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`text-xs ${STATUS_COLORS[r.status] || ''}`}>{r.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {r.file_url && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={r.file_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a>
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(r)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No {activeTab.toLowerCase()} records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Modal */}
      <Dialog open={modalOpen} onOpenChange={o => { if (!o) setModalOpen(false) }}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Add {activeTab}</DialogTitle>
              <DialogDescription>Upload a recruitment document for a job role.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {error && <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">{error}</div>}

              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title *</Label>
                <Input id="jobTitle" value={form.job_title} onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))} placeholder="e.g. Head Chef" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Branch</Label>
                  <Select value={form.branch} onValueChange={v => setForm(f => ({ ...f, branch: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Branches</SelectItem>
                      <SelectItem value="Ranna 1 (BOW)">Ranna 1 (BOW)</SelectItem>
                      <SelectItem value="Ranna 2 (Dalston)">Ranna 2 (Dalston)</SelectItem>
                      <SelectItem value="Ranna 3 (Old Kent)">Ranna 3 (Old Kent)</SelectItem>
                      <SelectItem value="Ranna 4 (Walthamstow)">Ranna 4 (Walthamstow)</SelectItem>
                      <SelectItem value="Ranna 5 (Southwoodford)">Ranna 5 (Southwoodford)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label>Document File (Optional)</Label>
                <div
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all duration-200 ${
                    isDragOver ? "border-primary bg-primary/5" : form.file_url ? "border-emerald-500 bg-emerald-500/5" : "border-muted-foreground/25 hover:border-primary/50"
                  }`}
                  onClick={() => document.getElementById("recruit-file-input")?.click()}
                >
                  <input id="recruit-file-input" type="file" className="hidden" onChange={e => { if (e.target.files?.[0]) performUpload(e.target.files[0]) }} />
                  {isUploadingFile ? (
                    <div className="space-y-2">
                      <UploadCloud className="h-7 w-7 mx-auto text-primary animate-bounce" />
                      <p className="text-sm font-semibold">Uploading... {uploadProgress}%</p>
                      <div className="w-full bg-muted rounded-full h-1.5 max-w-[200px] mx-auto overflow-hidden">
                        <div className="bg-primary h-1.5 transition-all" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  ) : form.file_url ? (
                    <div className="space-y-1">
                      <div className="h-7 w-7 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <p className="text-xs font-semibold text-emerald-700">Uploaded: {selectedFile?.name}</p>
                      <Button type="button" variant="link" size="sm" className="text-[10px] text-muted-foreground hover:text-red-500 h-auto p-0"
                        onClick={e => { e.stopPropagation(); setForm(f => ({ ...f, file_url: "", file_key: "" })); setSelectedFile(null) }}>
                        Change File
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <UploadCloud className="h-7 w-7 mx-auto text-muted-foreground/60" />
                      <p className="text-sm font-semibold">Drag & Drop or Click</p>
                      <p className="text-[10px] text-muted-foreground">PDF, DOCX, etc. (Max 10MB)</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea id="notes" rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any additional notes..." />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={o => { if (!o) setDeleteTarget(null) }}
        onConfirm={handleDelete}
        title="Delete Record"
        description={`Delete "${deleteTarget?.job_title}" ${deleteTarget?.document_type}? This will also remove the uploaded file.`}
        confirmLabel="Delete"
        destructive
      />
    </div>
  )
}
