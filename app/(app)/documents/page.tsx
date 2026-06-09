"use client"

import { useEffect, useState } from "react"
import { useDocuments, DOCUMENT_CATEGORIES } from "@/hooks/useDocuments"
import { useAuth } from "@/hooks/useAuth"
import { useUsers } from "@/hooks/useUsers"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { FileText, Plus, ExternalLink, Trash2, CalendarDays, Store, Search, UploadCloud } from "lucide-react"

export default function DocumentVaultPage() {
  const { user } = useAuth()
  const { documents, loading, fetchDocuments, uploadDocument, deleteDocument } = useDocuments()
  const { roles, refetch: fetchRoles } = useUsers()
  
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  // Form State
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("")
  const [branch, setBranch] = useState("all")
  const [fileUrl, setFileUrl] = useState("")
  const [expiresAt, setExpiresAt] = useState("")
  const [accessRoles, setAccessRoles] = useState<string[]>(['admin', 'manager']) // Default access
  const [error, setError] = useState<string | null>(null)

  // Drag and Drop / Progress Upload States
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploadingFile, setIsUploadingFile] = useState(false)
  const [uploadedKey, setUploadedKey] = useState<string | null>(null) // track R2 key for cleanup

  useEffect(() => {
    fetchDocuments()
    fetchRoles()
  }, [fetchDocuments, fetchRoles])

  const filteredDocs = documents.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === "all" || d.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const toggleRole = (role: string) => {
    setAccessRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role) 
        : [...prev, role]
    )
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const performUpload = async (file: File) => {
    // Guard: must be authenticated before touching R2
    if (!user) {
      setError("You must be logged in to upload documents.")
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
          const percent = Math.round((event.loaded / event.total) * 100)
          setUploadProgress(percent)
        }
      }

      const responsePromise = new Promise<{ url: string; key: string }>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const res = JSON.parse(xhr.responseText)
              resolve(res)
            } catch (err) {
              reject(new Error("Failed to parse response"))
            }
          } else {
            try {
              const res = JSON.parse(xhr.responseText)
              reject(new Error(res.error || "Upload failed"))
            } catch (err) {
              reject(new Error(`Upload failed with status ${xhr.status}`))
            }
          }
        }
        xhr.onerror = () => reject(new Error("Network error during upload"))
      })

      xhr.send(formData)

      const result = await responsePromise
      setFileUrl(result.url)
      setUploadedKey(result.key) // store key for potential cleanup
      setSelectedFile(file)
      
      // Auto-populate document title if empty
      if (!title) {
        const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
        const readableTitle = nameWithoutExt
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase())
        setTitle(readableTitle)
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
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      performUpload(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      performUpload(e.target.files[0])
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !category || !fileUrl) {
      setError("Please select/upload a file and fill in all required fields.")
      return
    }

    if (accessRoles.length === 0) {
      setError("Please select at least one role for access control.")
      return
    }

    setUploading(true)
    setError(null)
    
    try {
      await uploadDocument({
        title,
        category,
        branch: branch === "all" ? null : branch,
        file_url: fileUrl,
        expires_at: expiresAt || null,
        access_roles: accessRoles
      })
      
      setModalOpen(false)
      // Reset form
      setTitle("")
      setCategory("")
      setBranch("all")
      setFileUrl("")
      setExpiresAt("")
      setAccessRoles(['admin', 'manager'])
      setSelectedFile(null)
      setUploadedKey(null)
    } catch (err: any) {
      // Supabase metadata save failed — clean up the orphaned R2 file
      if (uploadedKey) {
        try {
          await fetch('/api/documents/delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: uploadedKey })
          })
        } catch (cleanupErr) {
          console.error("Failed to clean up R2 file after metadata save error:", cleanupErr)
        }
        // Reset file state so user can retry cleanly
        setFileUrl("")
        setSelectedFile(null)
        setUploadedKey(null)
      }
      setError(err.message || "Failed to save document metadata. The uploaded file has been removed.")
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this document?")) {
      const docToDelete = documents.find(d => d.id === id)
      if (docToDelete?.file_url) {
        try {
          const urlObj = new URL(docToDelete.file_url)
          const key = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname
          
          await fetch('/api/documents/delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key })
          })
        } catch (e) {
          console.error("Failed to delete file from R2, proceeding with DB deletion:", e)
        }
      }
      await deleteDocument(id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Document Vault" 
        description="Securely store and manage compliance documents, leases, and certificates." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Upload Document</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleUpload}>
              <DialogHeader>
                <DialogTitle>Upload New Document</DialogTitle>
                <DialogDescription>Add a document to the secure vault.</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                {error && (
                  <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                    {error}
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="title">Document Title *</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g. 2026 Public Liability Insurance" 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    required 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={category} onValueChange={setCategory} required>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {DOCUMENT_CATEGORIES.map(c => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="branch">Store / Branch</Label>
                    <Select value={branch} onValueChange={setBranch}>
                      <SelectTrigger id="branch">
                        <SelectValue placeholder="Company-wide" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Company-wide (All Stores)</SelectItem>
                        {user?.role === 'admin' ? (
                          <>
                            <SelectItem value="london">London</SelectItem>
                            <SelectItem value="manchester">Manchester</SelectItem>
                            <SelectItem value="birmingham">Birmingham</SelectItem>
                          </>
                        ) : (
                          <SelectItem value={user?.branch || "unknown"}>{user?.branch || "My Store"}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Document File *</Label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200 ${
                      isDragOver
                        ? "border-primary bg-primary/5 scale-[0.99]"
                        : fileUrl
                        ? "border-emerald-500 bg-emerald-500/5"
                        : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/10"
                    }`}
                    onClick={() => document.getElementById("file-upload-input")?.click()}
                  >
                    <input
                      id="file-upload-input"
                      type="file"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                    
                    {isUploadingFile ? (
                      <div className="space-y-2 py-2">
                        <UploadCloud className="h-8 w-8 mx-auto text-primary animate-bounce" />
                        <p className="text-sm font-semibold">Uploading file...</p>
                        <div className="w-full bg-muted rounded-full h-1.5 max-w-[200px] mx-auto overflow-hidden">
                          <div
                            className="bg-primary h-1.5 transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-muted-foreground">{uploadProgress}% uploaded</p>
                      </div>
                    ) : fileUrl ? (
                      <div className="space-y-2 py-1">
                        <div className="h-8 w-8 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <p className="text-xs font-semibold text-emerald-800">File uploaded successfully!</p>
                        <p className="text-[11px] font-mono text-muted-foreground truncate max-w-[280px] mx-auto">
                          {selectedFile?.name || "Uploaded File"}
                        </p>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          className="text-[10px] text-muted-foreground hover:text-red-500 h-auto p-0"
                          onClick={(e) => {
                            e.stopPropagation()
                            setFileUrl("")
                            setSelectedFile(null)
                          }}
                        >
                          Change File
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2 py-2">
                        <UploadCloud className="h-8 w-8 mx-auto text-muted-foreground/60" />
                        <p className="text-sm font-semibold">Drag & Drop Document Here</p>
                        <p className="text-[10px] text-muted-foreground">or click to browse from files (Max 10MB)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date (Optional)</Label>
                  <Input 
                    id="expiry" 
                    type="date"
                    value={expiresAt} 
                    onChange={e => setExpiresAt(e.target.value)} 
                  />
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <Label>Access Control</Label>
                  <p className="text-xs text-muted-foreground mb-3">Select which roles can view this document.</p>
                  <div className="grid grid-cols-2 gap-2">
                    {roles.map(r => (
                      <div key={r.name} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`role-${r.name}`}
                          checked={accessRoles.includes(r.name)}
                          onCheckedChange={() => toggleRole(r.name)}
                          disabled={r.name === 'admin'} // Admin always has access
                        />
                        <label 
                          htmlFor={`role-${r.name}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                        >
                          {r.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={uploading}>{uploading ? "Uploading..." : "Save Document"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card>
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between bg-muted/5">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search documents..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {DOCUMENT_CATEGORIES.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Document</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Store</th>
                  <th className="px-6 py-3 font-medium">Expiry</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDocs.map((doc) => {
                  const isExpired = doc.expires_at && new Date(doc.expires_at) < new Date()
                  
                  return (
                    <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{doc.title}</p>
                            <p className="text-xs text-muted-foreground">Uploaded by {doc.profiles?.full_name || 'Unknown'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {doc.category}
                      </td>
                      <td className="px-6 py-4">
                        {doc.branch ? (
                          <Badge variant="outline" className="capitalize"><Store className="h-3 w-3 mr-1" />{doc.branch}</Badge>
                        ) : (
                          <Badge variant="secondary">Company-wide</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {doc.expires_at ? (
                          <span className={`flex items-center gap-1 ${isExpired ? 'text-red-500 font-medium' : ''}`}>
                            <CalendarDays className="h-3 w-3" />
                            {new Date(doc.expires_at).toLocaleDateString()}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button variant="ghost" size="sm" asChild>
                          <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                        
                        {(user?.role === 'admin' || user?.user_id === doc.uploaded_by) && (
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(doc.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
                
                {filteredDocs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No documents found matching your filters.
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
