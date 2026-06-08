"use client"

import { useEffect, useState } from "react"
import { useBusinessInfo } from "@/hooks/useBusinessInfo"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, FileBadge, PenSquare, Store, AlertTriangle } from "lucide-react"

export default function LicensingPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_licensing')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("")
  const [licenceType, setLicenceType] = useState("")
  const [dpsName, setDpsName] = useState("")
  const [expiryDate, setExpiryDate] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "")
      setLicenceType(record.licence_type || "")
      setDpsName(record.dps_name || "")
      setExpiryDate(record.expiry_date || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "" : "")
      setLicenceType("")
      setDpsName("")
      setExpiryDate("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch,
      licence_type: licenceType,
      dps_name: dpsName,
      expiry_date: expiryDate || null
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
    if (confirm("Are you sure you want to delete this licence?")) {
      await deleteRecord(id)
    }
  }

  const isExpired = (dateString?: string) => dateString && new Date(dateString) < new Date()

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Licensing" 
        description="Track alcohol, late-night refreshment, and premises licences." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Licence</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Licence Record" : "Add Licence Record"}</DialogTitle>
                <DialogDescription>Add a local council licence for a specific branch.</DialogDescription>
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
                    <Label htmlFor="type">Licence Type *</Label>
                    <Select value={licenceType} onValueChange={setLicenceType} required>
                      <SelectTrigger id="type">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Premises Licence">Premises Licence</SelectItem>
                        <SelectItem value="Late Night Refreshment">Late Night Refreshment</SelectItem>
                        <SelectItem value="Personal Licence (Alcohol)">Personal Licence (Alcohol)</SelectItem>
                        <SelectItem value="Pavement Licence">Pavement Licence</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dps">Designated Premises Supervisor (DPS)</Label>
                  <Input id="dps" value={dpsName} onChange={e => setDpsName(e.target.value)} placeholder="Required for alcohol sales" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input id="expiry" type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
                </div>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Details"}</Button>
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
                  <th className="px-6 py-3 font-medium">Licence Type</th>
                  <th className="px-6 py-3 font-medium">DPS Name</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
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
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <FileBadge className="h-3 w-3" />
                        </div>
                        {row.licence_type}
                      </div>
                    </td>
                    <td className="px-6 py-4">{row.dps_name || '-'}</td>
                    <td className="px-6 py-4">
                      {row.expiry_date ? (
                        <span className={`flex items-center gap-1 ${isExpired(row.expiry_date) ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {isExpired(row.expiry_date) && <AlertTriangle className="h-3 w-3" />}
                          {new Date(row.expiry_date).toLocaleDateString()}
                        </span>
                      ) : '-'}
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
                      No licensing records found.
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
