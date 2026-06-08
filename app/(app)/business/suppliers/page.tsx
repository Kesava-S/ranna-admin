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
import { Plus, Trash2, Truck, PenSquare, Store, Phone, Mail } from "lucide-react"

export default function SuppliersPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_suppliers')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("all")
  const [category, setCategory] = useState("")
  const [supplierName, setSupplierName] = useState("")
  const [contactPerson, setContactPerson] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [deliveryDays, setDeliveryDays] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "all")
      setCategory(record.category || "")
      setSupplierName(record.supplier_name || "")
      setContactPerson(record.contact_person || "")
      setEmail(record.email || "")
      setPhone(record.phone || "")
      setDeliveryDays(record.delivery_days || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "all" : "all")
      setCategory("")
      setSupplierName("")
      setContactPerson("")
      setEmail("")
      setPhone("")
      setDeliveryDays("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch: branch === "all" ? null : branch,
      category,
      supplier_name: supplierName,
      contact_person: contactPerson,
      email,
      phone,
      delivery_days: deliveryDays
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
    if (confirm("Are you sure you want to delete this supplier?")) {
      await deleteRecord(id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Supplier Directory" 
        description="Manage your main suppliers, contact information, and delivery schedules." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Supplier</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Supplier" : "Add Supplier"}</DialogTitle>
                <DialogDescription>Add a vendor for fresh food, packaging, or beverages.</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch">Store / Branch *</Label>
                    <Select value={branch} onValueChange={setBranch} required>
                      <SelectTrigger id="branch">
                        <SelectValue placeholder="Company-wide" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Company-wide (All Stores)</SelectItem>
                        {user?.role === 'admin' ? (
                          <>
                            {branches.map(b => (
                              <SelectItem key={b.name} value={b.name} className="capitalize">{b.name}</SelectItem>
                            ))}
                          </>
                        ) : (
                          user?.branch && <SelectItem value={user.branch}>{user.branch}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Meat">Meat</SelectItem>
                        <SelectItem value="Vegetables">Vegetables</SelectItem>
                        <SelectItem value="Dairy">Dairy</SelectItem>
                        <SelectItem value="Packaging">Packaging</SelectItem>
                        <SelectItem value="Beverages">Beverages</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplierName">Supplier Name *</Label>
                  <Input id="supplierName" value={supplierName} onChange={e => setSupplierName(e.target.value)} required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Person</Label>
                  <Input id="contact" value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="days">Delivery Days</Label>
                  <Input id="days" value={deliveryDays} onChange={e => setDeliveryDays(e.target.value)} placeholder="e.g. Mon, Wed, Fri" />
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
          <div className="p-4"><TableSkeleton rows={3} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Supplier</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-6 py-3 font-medium">Delivery Days</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Truck className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{row.supplier_name}</p>
                          {row.category && <p className="text-xs text-muted-foreground">{row.category}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {row.branch ? (
                        <Badge variant="outline" className="capitalize"><Store className="h-3 w-3 mr-1" />{row.branch}</Badge>
                      ) : (
                        <Badge variant="secondary">Company-wide</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {row.contact_person && <p className="font-medium text-xs mb-1">{row.contact_person}</p>}
                      {row.email && <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> {row.email}</p>}
                      {row.phone && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Phone className="h-3 w-3" /> {row.phone}</p>}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{row.delivery_days || '-'}</td>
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
                      No supplier records found.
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
