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
import { Plus, Trash2, Smartphone, PenSquare, Store } from "lucide-react"

export default function ThirdPartyPage() {
  const { user } = useAuth()
  const { branches } = useBranch()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_third_party')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [branch, setBranch] = useState("")
  const [platformName, setPlatformName] = useState("")
  const [loginEmail, setLoginEmail] = useState("")
  const [commissionRate, setCommissionRate] = useState("")
  const [tabletId, setTabletId] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setBranch(record.branch || "")
      setPlatformName(record.platform_name || "")
      setLoginEmail(record.login_email || "")
      setCommissionRate(record.commission_rate || "")
      setTabletId(record.tablet_id || "")
    } else {
      setEditId(null)
      setBranch(user?.role !== 'admin' ? user?.branch || "" : "")
      setPlatformName("")
      setLoginEmail("")
      setCommissionRate("")
      setTabletId("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      branch,
      platform_name: platformName,
      login_email: loginEmail,
      commission_rate: commissionRate ? parseFloat(commissionRate) : null,
      tablet_id: tabletId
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
        title="Third Party Platforms" 
        description="Manage delivery partner logins, commission rates, and tablet IDs." 
      >
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Platform</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{editId ? "Edit Platform Record" : "Add Platform Record"}</DialogTitle>
                <DialogDescription>Store details for UberEats, Deliveroo, JustEat, etc.</DialogDescription>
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

                <div className="space-y-2">
                  <Label htmlFor="platform">Platform Name *</Label>
                  <Select value={platformName} onValueChange={setPlatformName} required>
                    <SelectTrigger id="platform">
                      <SelectValue placeholder="Select Platform..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UberEats">UberEats</SelectItem>
                      <SelectItem value="Deliveroo">Deliveroo</SelectItem>
                      <SelectItem value="JustEat">JustEat</SelectItem>
                      <SelectItem value="Chef Online">Chef Online</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="login">Login Email</Label>
                  <Input id="login" type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="commission">Commission Rate (%)</Label>
                    <Input id="commission" type="number" step="0.1" value={commissionRate} onChange={e => setCommissionRate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tablet">Tablet ID</Label>
                    <Input id="tablet" value={tabletId} onChange={e => setTabletId(e.target.value)} />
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
                  <th className="px-6 py-3 font-medium">Platform</th>
                  <th className="px-6 py-3 font-medium">Login Details</th>
                  <th className="px-6 py-3 font-medium">Commission & Tablet</th>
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
                    <td className="px-6 py-4 font-medium">
                      {row.platform_name}
                    </td>
                    <td className="px-6 py-4">{row.login_email || '-'}</td>
                    <td className="px-6 py-4">
                      {row.commission_rate ? `${row.commission_rate}%` : '-'}
                      {row.tablet_id && <p className="text-xs text-muted-foreground mt-0.5"><Smartphone className="h-3 w-3 inline mr-1"/>ID: {row.tablet_id}</p>}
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
                      No third-party platform records found.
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
