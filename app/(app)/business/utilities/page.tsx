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
import { Plus, Trash2, Zap, PenSquare, Store, AlertTriangle } from "lucide-react"

export default function UtilitiesPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_utilities')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("")
  const [utilityType, setUtilityType] = useState("")
  const [providerName, setProviderName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [contractExpiry, setContractExpiry] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "")
      setUtilityType(record.utility_type || "")
      setProviderName(record.provider_name || "")
      setAccountNumber(record.account_number || "")
      setContractExpiry(record.contract_expiry || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "" : "")
      setUtilityType("")
      setProviderName("")
      setAccountNumber("")
      setContractExpiry("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch,
      utility_type: utilityType,
      provider_name: providerName,
      account_number: accountNumber,
      contract_expiry: contractExpiry || null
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
    if (confirm("Are you sure you want to delete this utility record?")) {
      await deleteRecord(id)
    }
  }

  const isExpired = (dateString?: string) => dateString && new Date(dateString) < new Date()

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Utilities" 
        description="Manage your Gas, Electricity, Water, and Internet contracts per branch." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Utility</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Utility Record" : "Add Utility Record"}</DialogTitle>
                <DialogDescription>Track utility providers and contract renewals.</DialogDescription>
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
                    <Label htmlFor="type">Utility Type *</Label>
                    <Select value={utilityType} onValueChange={setUtilityType} required>
                      <SelectTrigger id="type">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Electricity">Electricity</SelectItem>
                        <SelectItem value="Gas">Gas</SelectItem>
                        <SelectItem value="Water">Water</SelectItem>
                        <SelectItem value="Internet/Phone">Internet & Phone</SelectItem>
                        <SelectItem value="Waste/Refuse">Waste & Refuse</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="provider">Provider Name</Label>
                  <Input id="provider" value={providerName} onChange={e => setProviderName(e.target.value)} placeholder="e.g. British Gas, BT" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="acc">Account Number</Label>
                  <Input id="acc" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiry">Contract Expiry Date</Label>
                  <Input id="expiry" type="date" value={contractExpiry} onChange={e => setContractExpiry(e.target.value)} />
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
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Provider & Account</th>
                  <th className="px-6 py-3 font-medium">Contract Expiry</th>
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
                          <Zap className="h-3 w-3" />
                        </div>
                        {row.utility_type}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium">{row.provider_name}</p>
                      {row.account_number && <p className="text-xs text-muted-foreground">Acc: {row.account_number}</p>}
                    </td>
                    <td className="px-6 py-4">
                      {row.contract_expiry ? (
                        <span className={`flex items-center gap-1 ${isExpired(row.contract_expiry) ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {isExpired(row.contract_expiry) && <AlertTriangle className="h-3 w-3" />}
                          {new Date(row.contract_expiry).toLocaleDateString()}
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
                      No utility records found.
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
