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
import { Plus, Trash2, Building2, PenSquare, Store, CreditCard } from "lucide-react"

export default function BankingEposPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_banking_epos')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("")
  const [bankName, setBankName] = useState("")
  const [sortCode, setSortCode] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [eposProvider, setEposProvider] = useState("")
  const [terminalIds, setTerminalIds] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "")
      setBankName(record.bank_name || "")
      setSortCode(record.sort_code || "")
      setAccountNumber(record.account_number || "")
      setEposProvider(record.epos_provider || "")
      setTerminalIds(record.terminal_ids || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "" : "")
      setBankName("")
      setSortCode("")
      setAccountNumber("")
      setEposProvider("")
      setTerminalIds("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch,
      bank_name: bankName,
      sort_code: sortCode,
      account_number: accountNumber,
      epos_provider: eposProvider,
      terminal_ids: terminalIds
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
        title="Banking & EPOS Details" 
        description="Store bank account details and till/EPOS configurations per branch." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Record</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Record" : "Add Banking & EPOS Record"}</DialogTitle>
                <DialogDescription>Add banking or point-of-sale data for a store.</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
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

                <div className="pt-2 border-t">
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2"><Building2 className="h-4 w-4" /> Banking Details</h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="bank">Bank Name</Label>
                      <Input id="bank" value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. Barclays" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="sort">Sort Code</Label>
                        <Input id="sort" value={sortCode} onChange={e => setSortCode(e.target.value)} placeholder="00-00-00" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="acc">Account Number</Label>
                        <Input id="acc" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2"><CreditCard className="h-4 w-4" /> EPOS & Terminals</h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="epos">EPOS Provider</Label>
                      <Input id="epos" value={eposProvider} onChange={e => setEposProvider(e.target.value)} placeholder="e.g. Square, Zettle" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="terminals">Terminal IDs</Label>
                      <Input id="terminals" value={terminalIds} onChange={e => setTerminalIds(e.target.value)} placeholder="Comma separated IDs" />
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
          <div className="p-4"><TableSkeleton rows={3} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Bank Details</th>
                  <th className="px-6 py-3 font-medium">EPOS Provider</th>
                  <th className="px-6 py-3 font-medium">Terminal IDs</th>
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
                      {row.bank_name || '-'}
                      {row.account_number && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {row.sort_code} • {row.account_number.slice(-4).padStart(row.account_number.length, '*')}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">{row.epos_provider || '-'}</td>
                    <td className="px-6 py-4">{row.terminal_ids || '-'}</td>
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
                      No banking records found.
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
