"use client"

import { useEffect, useState } from "react"
import { useBusinessInfo } from "@/hooks/useBusinessInfo"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Plus, Trash2, Calculator, PenSquare, Phone, Mail } from "lucide-react"

export default function AccountantPage() {
  const { user } = useAuth()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_accountants')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [firmName, setFirmName] = useState("")
  const [contactPerson, setContactPerson] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [servicesProvided, setServicesProvided] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setFirmName(record.firm_name || "")
      setContactPerson(record.contact_person || "")
      setEmail(record.email || "")
      setPhone(record.phone || "")
      setServicesProvided(record.services_provided || "")
    } else {
      setEditId(null)
      setFirmName("")
      setContactPerson("")
      setEmail("")
      setPhone("")
      setServicesProvided("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      firm_name: firmName,
      contact_person: contactPerson,
      email,
      phone,
      services_provided: servicesProvided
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
    if (confirm("Are you sure you want to delete this accountant record?")) {
      await deleteRecord(id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Accountant Details" 
        description="Manage company-wide accounting firms and financial contacts." 
      >
        {user?.role === 'admin' && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Accountant</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{editId ? "Edit Accountant" : "Add Accountant"}</DialogTitle>
                  <DialogDescription>Add financial representatives and their contact info.</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="firm">Firm Name *</Label>
                    <Input id="firm" value={firmName} onChange={e => setFirmName(e.target.value)} required />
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
                    <Label htmlFor="services">Services Provided</Label>
                    <Textarea id="services" value={servicesProvided} onChange={e => setServicesProvided(e.target.value)} rows={3} placeholder="e.g. Payroll, Year End Accounts, VAT Returns" />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Details"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={3} columns={4} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Accounting Firm</th>
                  <th className="px-6 py-3 font-medium">Contact Details</th>
                  <th className="px-6 py-3 font-medium">Services Provided</th>
                  {user?.role === 'admin' && <th className="px-6 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Calculator className="h-4 w-4" />
                        </div>
                        <p className="font-medium">{row.firm_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {row.contact_person && <p className="font-medium text-xs mb-1">{row.contact_person}</p>}
                      {row.email && <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> {row.email}</p>}
                      {row.phone && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Phone className="h-3 w-3" /> {row.phone}</p>}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground max-w-[250px] truncate">{row.services_provided || '-'}</td>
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
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      No accountant records found.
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
