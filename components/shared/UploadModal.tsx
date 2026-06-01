"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BRANCHES } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { todayISO } from "@/lib/utils"

const schema = z.object({
  title:       z.string().min(2, "Title is required"),
  category:    z.string().min(1, "Category is required"),
  branch:      z.string().min(1, "Branch is required"),
  expiry_date: z.string().optional(),
  file:        z.any().optional(),
})

type FormValues = z.infer<typeof schema>

interface UploadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: string[]
  onUpload: (data: { title: string; category: string; branch: string; expiry_date: string | null; uploaded_by: string; file_url: string; status: string }) => void
  defaultCategory?: string
  defaultBranch?: string
}

export function UploadModal({ open, onOpenChange, categories, onUpload, defaultCategory, defaultBranch }: UploadModalProps) {
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: defaultCategory ?? "",
      branch: defaultBranch ?? (user?.branch ?? ""),
    },
  })

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))
    onUpload({
      title: data.title,
      category: data.category,
      branch: data.branch,
      expiry_date: data.expiry_date || null,
      uploaded_by: user?.name ?? "Unknown",
      file_url: "#",
      status: data.expiry_date ? "Valid" : "Valid",
    })
    toast.success("Document uploaded successfully")
    reset()
    onOpenChange(false)
    setSubmitting(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Document Title</Label>
            <Input placeholder="e.g. Gas Safety Certificate" {...register("title")} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select onValueChange={v => setValue("category", v)} defaultValue={defaultCategory}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Branch</Label>
            <Select
              onValueChange={v => setValue("branch", v)}
              defaultValue={defaultBranch ?? user?.branch ?? ""}
              disabled={user?.role !== "admin"}
            >
              <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
              <SelectContent>
                {BRANCHES.map(b => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.branch && <p className="text-xs text-destructive">{errors.branch.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Expiry Date (optional)</Label>
            <Input type="date" {...register("expiry_date")} />
          </div>

          <div className="space-y-1.5">
            <Label>File</Label>
            <Input type="file" {...register("file")} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
            <p className="text-xs text-muted-foreground">File stored in memory only (demo mode)</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Upload
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
