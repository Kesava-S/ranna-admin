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
import { Plus, Trash2, Home, PenSquare, Store } from "lucide-react"

export default function LeasePropertyPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_lease_property')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("")
  const [landlordName, setLandlordName] = useState("")
  const [landlordContact, setLandlordContact] = useState("")
  const [rentAmount, setRentAmount] = useState("")
  const [rentReview, setRentReview] = useState("")
  const [breakClause, setBreakClause] = useState("")
  const [expiryDate, setExpiryDate] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "")
      setLandlordName(record.landlord_name || "")
      setLandlordContact(record.landlord_contact || "")
      setRentAmount(record.rent_amount || "")
      setRentReview(record.next_rent_review || "")
      setBreakClause(record.break_clause || "")
      setExpiryDate(record.expiry_date || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "" : "")
      setLandlordName("")
      setLandlordContact("")
      setRentAmount("")
      setRentReview("")
      setBreakClause("")
      setExpiryDate("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch,
      landlord_name: landlordName,
      landlord_contact: landlordContact,
      rent_amount: rentAmount ? parseFloat(rentAmount) : null,
      next_rent_review: rentReview || null,
      break_clause: breakClause || null,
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
    if (confirm("Are you sure you want to delete this lease record?")) {
      await deleteRecord(id)
    }
  }

  const isExpired = (dateString?: string) => dateString && new Date(dateString) < new Date()

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Lease & Property" 
        description="Manage lease agreements, landlords, rent reviews, and expiry dates per branch." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Record</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Lease Record" : "Add Lease Record"}</DialogTitle>
                <DialogDescription>Track property metrics for a specific store.</DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2 col-span-2">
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
                  <Label htmlFor="landlord">Landlord Name</Label>
                  <Input id="landlord" value={landlordName} onChange={e => setLandlordName(e.target.value)} required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="contact">Landlord Contact (Email/Phone)</Label>
                  <Input id="contact" value={landlordContact} onChange={e => setLandlordContact(e.target.value)} />
                </div>

                <div className="space-y-2 col-span-2">
                  <Label htmlFor="rent">Rent Amount (per annum)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">£</span>
                    <Input id="rent" type="number" step="0.01" value={rentAmount} onChange={e => setRentAmount(e.target.value)} className="pl-7" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="review">Next Rent Review</Label>
                  <Input id="review" type="date" value={rentReview} onChange={e => setRentReview(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="break">Break Clause Date</Label>
                  <Input id="break" type="date" value={breakClause} onChange={e => setBreakClause(e.target.value)} />
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="expiry">Lease Expiry Date</Label>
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
          <div className="p-4"><TableSkeleton rows={3} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Landlord</th>
                  <th className="px-6 py-3 font-medium">Rent Amount</th>
                  <th className="px-6 py-3 font-medium">Next Review</th>
                  <th className="px-6 py-3 font-medium">Lease Expiry</th>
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
                      {row.landlord_name}
                      {row.landlord_contact && <p className="text-xs text-muted-foreground mt-0.5">{row.landlord_contact}</p>}
                    </td>
                    <td className="px-6 py-4">{row.rent_amount ? `£${Number(row.rent_amount).toLocaleString()}` : '-'}</td>
                    <td className="px-6 py-4">
                      {row.next_rent_review ? (
                        <span className={isExpired(row.next_rent_review) ? 'text-red-500 font-medium' : ''}>
                          {new Date(row.next_rent_review).toLocaleDateString()}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {row.expiry_date ? (
                        <Badge variant={isExpired(row.expiry_date) ? "destructive" : "secondary"}>
                          {new Date(row.expiry_date).toLocaleDateString()}
                        </Badge>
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
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      No lease records found.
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
