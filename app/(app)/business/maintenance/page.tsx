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
import { Plus, Trash2, Wrench, PenSquare, Store, Phone, Mail } from "lucide-react"

export default function MaintenancePage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_maintenance')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("all")
  const [tradeCategory, setTradeCategory] = useState("")
  const [contractorName, setContractorName] = useState("")
  const [contactPerson, setContactPerson] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [calloutFee, setCalloutFee] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "all")
      setTradeCategory(record.trade_category || "")
      setContractorName(record.contractor_name || "")
      setContactPerson(record.contact_person || "")
      setEmail(record.email || "")
      setPhone(record.phone || "")
      setCalloutFee(record.callout_fee || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "all" : "all")
      setTradeCategory("")
      setContractorName("")
      setContactPerson("")
      setEmail("")
      setPhone("")
      setCalloutFee("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch: branch === "all" ? null : branch,
      trade_category: tradeCategory,
      contractor_name: contractorName,
      contact_person: contactPerson,
      email,
      phone,
      callout_fee: calloutFee ? parseFloat(calloutFee) : null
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
    if (confirm("Are you sure you want to delete this maintenance contractor?")) {
      await deleteRecord(id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Maintenance Contractors" 
        description="Directory of plumbers, electricians, HVAC specialists, and repairmen." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Contractor</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Contractor" : "Add Contractor"}</DialogTitle>
                <DialogDescription>Add a tradesperson to your maintenance directory.</DialogDescription>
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
                    <Label htmlFor="trade">Trade Category *</Label>
                    <Select value={tradeCategory} onValueChange={setTradeCategory} required>
                      <SelectTrigger id="trade">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Plumber">Plumber</SelectItem>
                        <SelectItem value="Electrician">Electrician</SelectItem>
                        <SelectItem value="HVAC">HVAC / AC</SelectItem>
                        <SelectItem value="Pest Control">Pest Control</SelectItem>
                        <SelectItem value="General Builder">General Builder</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contractor">Company / Contractor Name *</Label>
                  <Input id="contractor" value={contractorName} onChange={e => setContractorName(e.target.value)} required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Person</Label>
                  <Input id="contact" value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fee">Callout Fee</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">£</span>
                      <Input id="fee" type="number" step="0.01" value={calloutFee} onChange={e => setCalloutFee(e.target.value)} className="pl-7" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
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
                  <th className="px-6 py-3 font-medium">Contractor</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-6 py-3 font-medium">Callout Fee</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Wrench className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{row.contractor_name}</p>
                          {row.trade_category && <p className="text-xs text-muted-foreground">{row.trade_category}</p>}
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
                      {row.phone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> {row.phone}</p>}
                      {row.email && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Mail className="h-3 w-3" /> {row.email}</p>}
                    </td>
                    <td className="px-6 py-4">
                      {row.callout_fee ? `£${Number(row.callout_fee).toLocaleString()}` : '-'}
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
                      No maintenance contractors found.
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
