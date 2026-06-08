import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Store } from "@/hooks/useStores"
import { createClient } from "@/lib/supabase/client"

interface StoreModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  store?: Store | null
  onSuccess: () => void
}

export function StoreModal({ open, onOpenChange, store, onSuccess }: StoreModalProps) {
  const [name, setName] = useState("")
  const [location, setLocation] = useState("")
  const [status, setStatus] = useState<"Active" | "Inactive" | "Deactivated">("Active")
  const [saving, setSaving] = useState(false)
  
  const supabase = createClient()
  const isEditing = !!store

  useEffect(() => {
    if (open) {
      setName(store?.name || "")
      setLocation(store?.location || "")
      setStatus(store?.status || "Active")
    }
  }, [open, store])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setSaving(true)
    
    try {
      if (isEditing) {
        const { error } = await supabase
          .from("stores")
          .update({ name: name.trim(), location: location.trim() || null, status })
          .eq("id", store.id)

        if (error) throw error
        toast.success("Store updated successfully")
      } else {
        const { error } = await supabase
          .from("stores")
          .insert({ name: name.trim(), location: location.trim() || null, status })

        if (error) throw error
        toast.success("Store added successfully")
      }
      onSuccess()
      onOpenChange(false)
    } catch (err: any) {
      console.error("Error saving store:", err)
      toast.error(err.message || "Failed to save store")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Store" : "Add New Store"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update store details below." : "Create a new store branch for the admin panel."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Store Name *</label>
            <Input 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="e.g. Dalston" 
              required 
              disabled={saving}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Location</label>
            <Input 
              value={location} 
              onChange={e => setLocation(e.target.value)} 
              placeholder="e.g. Kingsland High St, London" 
              disabled={saving}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <Select 
              value={status} 
              onValueChange={(v: any) => setStatus(v)}
              disabled={saving}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Deactivated">Deactivated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !name.trim()}>
              {saving ? "Saving..." : "Save Store"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
