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
import { Plus, Trash2, Building, PenSquare } from "lucide-react"

export default function CompanyDetailsPage() {
  const { user } = useAuth()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_company_details')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [regNo, setRegNo] = useState("")
  const [vatNo, setVatNo] = useState("")
  const [utrNo, setUtrNo] = useState("")
  const [address, setAddress] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setRegNo(record.registration_number || "")
      setVatNo(record.vat_number || "")
      setUtrNo(record.utr_number || "")
      setAddress(record.registered_address || "")
    } else {
      setEditId(null)
      setRegNo("")
      setVatNo("")
      setUtrNo("")
      setAddress("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      registration_number: regNo,
      vat_number: vatNo,
      utr_number: utrNo,
      registered_address: address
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
    if (confirm("Are you sure you want to delete this record?")) {
      await deleteRecord(id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Company Details" 
        description="Manage your core business registration, VAT, and UTR information." 
      >
        {user?.role === 'admin' && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Details</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{editId ? "Edit Company Details" : "Add Company Details"}</DialogTitle>
                  <DialogDescription>Store official registration numbers for the business.</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="regNo">Company Registration Number</Label>
                    <Input id="regNo" value={regNo} onChange={e => setRegNo(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vatNo">VAT Number</Label>
                    <Input id="vatNo" value={vatNo} onChange={e => setVatNo(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="utrNo">UTR Number</Label>
                    <Input id="utrNo" value={utrNo} onChange={e => setUtrNo(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Registered Address</Label>
                    <Textarea id="address" value={address} onChange={e => setAddress(e.target.value)} rows={3} />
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
                  <th className="px-6 py-3 font-medium">Company Reg No.</th>
                  <th className="px-6 py-3 font-medium">VAT Number</th>
                  <th className="px-6 py-3 font-medium">UTR Number</th>
                  <th className="px-6 py-3 font-medium">Registered Address</th>
                  {user?.role === 'admin' && <th className="px-6 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      {row.registration_number}
                    </td>
                    <td className="px-6 py-4">{row.vat_number || '-'}</td>
                    <td className="px-6 py-4">{row.utr_number || '-'}</td>
                    <td className="px-6 py-4 max-w-[250px] truncate">{row.registered_address || '-'}</td>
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
                      No company details found.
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
