"use client"

import { useEffect, useState } from "react"
import { useBusinessInfo } from "@/hooks/useBusinessInfo"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Globe, PenSquare, AlertTriangle, ExternalLink } from "lucide-react"

export default function WebsiteDigitalPage() {
  const { user } = useAuth()
  const { data, loading, fetchData, addRecord, updateRecord, deleteRecord } = useBusinessInfo('biz_websites')
  
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const [editId, setEditId] = useState<string | null>(null)
  const [domainName, setDomainName] = useState("")
  const [registrar, setRegistrar] = useState("")
  const [hostingProvider, setHostingProvider] = useState("")
  const [cmsLoginUrl, setCmsLoginUrl] = useState("")
  const [expiryDate, setExpiryDate] = useState("")

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openModal = (record?: any) => {
    if (record) {
      setEditId(record.id)
      setDomainName(record.domain_name || "")
      setRegistrar(record.registrar || "")
      setHostingProvider(record.hosting_provider || "")
      setCmsLoginUrl(record.cms_login_url || "")
      setExpiryDate(record.expiry_date || "")
    } else {
      setEditId(null)
      setDomainName("")
      setRegistrar("")
      setHostingProvider("")
      setCmsLoginUrl("")
      setExpiryDate("")
    }
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const payload = {
      domain_name: domainName,
      registrar,
      hosting_provider: hostingProvider,
      cms_login_url: cmsLoginUrl,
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
    if (confirm("Are you sure you want to delete this website record?")) {
      await deleteRecord(id)
    }
  }

  const isExpired = (dateString?: string) => dateString && new Date(dateString) < new Date()

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Website & Digital" 
        description="Manage domain names, hosting providers, and CMS access." 
      >
        {user?.role === 'admin' && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openModal()}><Plus className="h-4 w-4 mr-2" /> Add Website</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{editId ? "Edit Website" : "Add Website"}</DialogTitle>
                  <DialogDescription>Store your company domain names and hosting details.</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="domain">Domain Name *</Label>
                    <Input id="domain" value={domainName} onChange={e => setDomainName(e.target.value)} placeholder="e.g. yourrestaurant.com" required />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="registrar">Registrar</Label>
                      <Input id="registrar" value={registrar} onChange={e => setRegistrar(e.target.value)} placeholder="e.g. GoDaddy, Namecheap" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hosting">Hosting Provider</Label>
                      <Input id="hosting" value={hostingProvider} onChange={e => setHostingProvider(e.target.value)} placeholder="e.g. Vercel, AWS" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cms">CMS Login URL</Label>
                    <Input id="cms" type="url" value={cmsLoginUrl} onChange={e => setCmsLoginUrl(e.target.value)} placeholder="https://..." />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expiry">Domain Expiry Date</Label>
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
        )}
      </PageHeader>

      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={3} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Domain Name</th>
                  <th className="px-6 py-3 font-medium">Infrastructure</th>
                  <th className="px-6 py-3 font-medium">CMS Access</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
                  {user?.role === 'admin' && <th className="px-6 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Globe className="h-4 w-4" />
                        </div>
                        <a href={`https://${row.domain_name}`} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline flex items-center gap-1">
                          {row.domain_name}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {row.registrar && <p className="text-xs text-muted-foreground mb-1">Registrar: <span className="font-medium text-foreground">{row.registrar}</span></p>}
                      {row.hosting_provider && <p className="text-xs text-muted-foreground">Hosting: <span className="font-medium text-foreground">{row.hosting_provider}</span></p>}
                    </td>
                    <td className="px-6 py-4">
                      {row.cms_login_url ? (
                        <a href={row.cms_login_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-xs flex items-center gap-1">
                          CMS Login <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {row.expiry_date ? (
                        <span className={`flex items-center gap-1 ${isExpired(row.expiry_date) ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {isExpired(row.expiry_date) && <AlertTriangle className="h-3 w-3" />}
                          {new Date(row.expiry_date).toLocaleDateString()}
                        </span>
                      ) : '-'}
                    </td>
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
                      No website records found.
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
