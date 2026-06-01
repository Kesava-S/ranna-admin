"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_DOCUMENTS } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { ExpiryBadge } from "@/components/shared/StatusBadge"
import { EmptyState } from "@/components/shared/EmptyState"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { formatDate, getDaysUntilExpiry } from "@/lib/utils"
import { Plus, FileText, Download, Eye, Trash2, Upload, Loader2, Search } from "lucide-react"
import { toast } from "sonner"

const CATEGORIES = ["Legal", "Insurance", "Food Safety", "HR", "Health & Safety", "Fire Safety", "Environmental", "Operations", "Other"]

const uploadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  expiry_date: z.string().optional(),
  branch_id: z.string().min(1, "Branch is required"),
})
type UploadForm = z.infer<typeof uploadSchema>

export default function DocumentsPage() {
  const { user } = useAuth()
  const { branches, selectedBranch } = useBranch()
  const [documents, setDocuments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [search, setSearch] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<UploadForm>({ resolver: zodResolver(uploadSchema) })

  useEffect(() => { if (user) fetchDocuments() }, [user, selectedBranch])

  const fetchDocuments = async () => {
    setLoading(true)
    if (USE_MOCK) {
      setDocuments(MOCK_DOCUMENTS)
      setLoading(false)
      return
    }
    const supabase = createClient()
    let query = supabase.from("documents").select("*, branches(name), users(name)").order("created_at", { ascending: false })
    if (user?.role !== "admin") query = query.eq("branch_id", selectedBranch?.id || "")
    else if (selectedBranch) query = query.eq("branch_id", selectedBranch.id)
    const { data } = await query
    setDocuments(data || [])
    setLoading(false)
  }

  const onUpload = async (data: UploadForm) => {
    if (USE_MOCK) { toast.success("(Mock) Document uploaded successfully"); setShowUpload(false); reset(); setFile(null); return }
    if (!file) { toast.error("Please select a file"); return }
    setUploading(true)
    const supabase = createClient()
    const fileName = `${data.branch_id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`
    const { error: uploadError } = await supabase.storage.from("documents").upload(fileName, file)
    if (uploadError) { toast.error("File upload failed"); setUploading(false); return }
    const { data: { publicUrl } } = supabase.storage.from("documents").getPublicUrl(fileName)
    await supabase.from("documents").insert({ title: data.title, category: data.category, branch_id: data.branch_id, file_url: publicUrl, expiry_date: data.expiry_date || null, uploaded_by: user!.id })
    toast.success("Document uploaded")
    reset(); setFile(null); setShowUpload(false); fetchDocuments()
    setUploading(false)
  }

  const deleteDocument = async (doc: any) => {
    if (USE_MOCK) { setDocuments((prev) => prev.filter((d) => d.id !== doc.id)); toast.success("(Mock) Document deleted"); return }
    const supabase = createClient()
    await supabase.from("documents").delete().eq("id", doc.id)
    toast.success("Document deleted"); fetchDocuments()
  }

  const filtered = documents.filter((doc) => {
    const matchesSearch = !search || doc.title.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = filterCategory === "all" || doc.category === filterCategory
    let matchesStatus = true
    if (filterStatus !== "all") {
      const days = getDaysUntilExpiry(doc.expiry_date)
      if (filterStatus === "valid") matchesStatus = days === null || days > 30
      if (filterStatus === "expiring") matchesStatus = days !== null && days >= 0 && days <= 30
      if (filterStatus === "expired") matchesStatus = days !== null && days < 0
    }
    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <div>
      <PageHeader title="Document Vault" description="Upload, manage, and track all branch documents and certificates">
        {(user?.role === "admin" || user?.role === "manager") && (
          <Button onClick={() => { setShowUpload(true); setValue("branch_id", selectedBranch?.id || "") }}>
            <Plus className="h-4 w-4" /> Upload Document
          </Button>
        )}
      </PageHeader>

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search documents..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="All Categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="valid">Valid</SelectItem>
                <SelectItem value="expiring">Expiring Soon</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={FileText} title="No documents found" description="Upload your first document to get started.">
              {(user?.role === "admin" || user?.role === "manager") && <Button onClick={() => setShowUpload(true)}><Plus className="h-4 w-4" /> Upload Document</Button>}
            </EmptyState>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="hidden md:table-cell">Branch</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Uploaded By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.title}</TableCell>
                    <TableCell><span className="text-xs bg-secondary px-2 py-0.5 rounded-full">{doc.category}</span></TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{doc.branches?.name || "—"}</TableCell>
                    <TableCell className="text-sm">{doc.expiry_date ? formatDate(doc.expiry_date) : "No expiry"}</TableCell>
                    <TableCell><ExpiryBadge expiryDate={doc.expiry_date} /></TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{doc.users?.name || "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild title="View"><a href={doc.file_url} target="_blank" rel="noopener noreferrer"><Eye className="h-4 w-4" /></a></Button>
                        <Button variant="ghost" size="icon" asChild title="Download"><a href={doc.file_url} download><Download className="h-4 w-4" /></a></Button>
                        {user?.role !== "staff" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Document</AlertDialogTitle>
                                <AlertDialogDescription>Are you sure you want to delete "{doc.title}"? This cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteDocument(doc)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onUpload)} className="space-y-4">
            <div className="space-y-2"><Label>Document Title</Label><Input placeholder="e.g. Food Hygiene Certificate 2025" {...register("title")} />{errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}</div>
            <div className="space-y-2"><Label>Category</Label>
              <Select onValueChange={(v) => setValue("category", v)}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
              {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
            </div>
            {user?.role === "admin" && (
              <div className="space-y-2"><Label>Branch</Label>
                <Select onValueChange={(v) => setValue("branch_id", v)} defaultValue={selectedBranch?.id}>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2"><Label>Expiry Date (optional)</Label><Input type="date" {...register("expiry_date")} /></div>
            <div className="space-y-2">
              <Label>File (PDF)</Label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" id="file-upload" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">{file ? file.name : "Click to select PDF or image"}</p>
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowUpload(false)}>Cancel</Button>
              <Button type="submit" disabled={uploading}>{uploading && <Loader2 className="h-4 w-4 animate-spin" />} Upload</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
