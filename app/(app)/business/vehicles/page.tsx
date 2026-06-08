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
import { Plus, Trash2, Car, PenSquare, Store, AlertTriangle } from "lucide-react"

export default function VehiclesPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_vehicles')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("all")
  const [registrationPlate, setRegistrationPlate] = useState("")
  const [makeModel, setMakeModel] = useState("")
  const [assignedTo, setAssignedTo] = useState("")
  const [motExpiry, setMotExpiry] = useState("")
  const [taxExpiry, setTaxExpiry] = useState("")
  const [insuranceExpiry, setInsuranceExpiry] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "all")
      setRegistrationPlate(record.registration_plate || "")
      setMakeModel(record.make_model || "")
      setAssignedTo(record.assigned_to || "")
      setMotExpiry(record.mot_expiry || "")
      setTaxExpiry(record.tax_expiry || "")
      setInsuranceExpiry(record.insurance_expiry || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "all" : "all")
      setRegistrationPlate("")
      setMakeModel("")
      setAssignedTo("")
      setMotExpiry("")
      setTaxExpiry("")
      setInsuranceExpiry("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch: branch === "all" ? null : branch,
      registration_plate: registrationPlate.toUpperCase(),
      make_model: makeModel,
      assigned_to: assignedTo,
      mot_expiry: motExpiry || null,
      tax_expiry: taxExpiry || null,
      insurance_expiry: insuranceExpiry || null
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
    if (confirm("Are you sure you want to delete this vehicle?")) {
      await deleteRecord(id)
    }
  }

  const isExpired = (dateString?: string) => dateString && new Date(dateString) < new Date()

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Vehicle Management" 
        description="Track company vehicles, MOTs, tax, and insurance expiry dates." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Vehicle</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Vehicle" : "Add Vehicle"}</DialogTitle>
                <DialogDescription>Add a car, van, or delivery bike to the system.</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch">Assigned Branch</Label>
                    <Select value={branch} onValueChange={setBranch}>
                      <SelectTrigger id="branch">
                        <SelectValue placeholder="Pool Vehicle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Pool Vehicle (Company-wide)</SelectItem>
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
                    <Label htmlFor="assigned">Assigned Driver</Label>
                    <Input id="assigned" value={assignedTo} onChange={e => setAssignedTo(e.target.value)} placeholder="e.g. John Doe" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg">Registration Plate *</Label>
                    <Input id="reg" value={registrationPlate} onChange={e => setRegistrationPlate(e.target.value)} className="uppercase" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="make">Make & Model</Label>
                    <Input id="make" value={makeModel} onChange={e => setMakeModel(e.target.value)} placeholder="e.g. Ford Transit" />
                  </div>
                </div>

                <div className="pt-2 border-t space-y-4">
                  <h4 className="text-sm font-medium">Compliance Expiry Dates</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="mot">MOT</Label>
                      <Input id="mot" type="date" value={motExpiry} onChange={e => setMotExpiry(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tax">Road Tax</Label>
                      <Input id="tax" type="date" value={taxExpiry} onChange={e => setTaxExpiry(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="insurance">Insurance</Label>
                      <Input id="insurance" type="date" value={insuranceExpiry} onChange={e => setInsuranceExpiry(e.target.value)} />
                    </div>
                  </div>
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
                  <th className="px-6 py-3 font-medium">Vehicle</th>
                  <th className="px-6 py-3 font-medium">Branch / Driver</th>
                  <th className="px-6 py-3 font-medium">MOT Expiry</th>
                  <th className="px-6 py-3 font-medium">Tax Expiry</th>
                  <th className="px-6 py-3 font-medium">Ins. Expiry</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Car className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-foreground font-mono tracking-wider">{row.registration_plate}</p>
                          {row.make_model && <p className="text-xs text-muted-foreground">{row.make_model}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {row.branch ? (
                        <Badge variant="outline" className="capitalize mb-1"><Store className="h-3 w-3 mr-1" />{row.branch}</Badge>
                      ) : (
                        <Badge variant="secondary" className="mb-1">Pool Vehicle</Badge>
                      )}
                      {row.assigned_to && <p className="text-xs text-muted-foreground mt-1">Driver: {row.assigned_to}</p>}
                    </td>
                    <td className="px-6 py-4">
                      {row.mot_expiry ? (
                        <span className={`flex items-center gap-1 ${isExpired(row.mot_expiry) ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {isExpired(row.mot_expiry) && <AlertTriangle className="h-3 w-3" />}
                          {new Date(row.mot_expiry).toLocaleDateString()}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {row.tax_expiry ? (
                        <span className={`flex items-center gap-1 ${isExpired(row.tax_expiry) ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {isExpired(row.tax_expiry) && <AlertTriangle className="h-3 w-3" />}
                          {new Date(row.tax_expiry).toLocaleDateString()}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {row.insurance_expiry ? (
                        <span className={`flex items-center gap-1 ${isExpired(row.insurance_expiry) ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {isExpired(row.insurance_expiry) && <AlertTriangle className="h-3 w-3" />}
                          {new Date(row.insurance_expiry).toLocaleDateString()}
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
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      No vehicles found.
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
