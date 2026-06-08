"use client"

import { useEffect, useState } from "react"
import { useDocuments } from "@/hooks/useDocuments"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { FileText, ShieldAlert, CheckCircle, Store, ExternalLink } from "lucide-react"

export default function DocumentExpiryTrackerPage() {
  const { user } = useAuth()
  const { documents, loading, fetchDocuments } = useDocuments()

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Only care about documents that actually have an expiry date
  const expiringDocs = documents.filter(d => d.expires_at)

  const isExpired = (dateString: string) => new Date(dateString) < new Date()
  
  const isExpiringSoon = (dateString: string) => {
    const today = new Date()
    const exp = new Date(dateString)
    if (exp < today) return false
    
    const diffTime = Math.abs(exp.getTime() - today.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays <= 30
  }

  // Metrics
  const expiredCount = expiringDocs.filter(d => isExpired(d.expires_at!)).length
  const soonCount = expiringDocs.filter(d => isExpiringSoon(d.expires_at!)).length

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Document Expiry Tracker" 
        description="Monitor compliance documents to ensure leases and certificates are renewed on time." 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-red-600 mb-1">Expired Documents</h3>
            <p className="text-3xl font-bold text-red-700">{expiredCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/5 border-amber-500/20">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-amber-600 mb-1">Expiring within 30 Days</h3>
            <p className="text-3xl font-bold text-amber-700">{soonCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-emerald-600 mb-1">Valid Documents</h3>
            <p className="text-3xl font-bold text-emerald-700">{expiringDocs.length - expiredCount - soonCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Document</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Branch</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
                  <th className="px-6 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {expiringDocs.map((doc) => {
                  const expired = isExpired(doc.expires_at!)
                  const expiringSoon = isExpiringSoon(doc.expires_at!)
                  
                  return (
                    <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                          <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline flex items-center gap-1">
                            {doc.title} <ExternalLink className="h-3 w-3 text-muted-foreground" />
                          </a>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{doc.category}</td>
                      <td className="px-6 py-4">
                        {doc.branch ? (
                          <Badge variant="outline" className="capitalize"><Store className="h-3 w-3 mr-1" />{doc.branch}</Badge>
                        ) : (
                          <Badge variant="secondary">Company-wide</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {new Date(doc.expires_at!).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {expired ? (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-600">
                            <ShieldAlert className="h-3 w-3 mr-1" /> Expired
                          </Badge>
                        ) : expiringSoon ? (
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 hover:text-amber-600">
                            <ShieldAlert className="h-3 w-3 mr-1" /> Expiring Soon
                          </Badge>
                        ) : (
                          <Badge variant="default" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-600">
                            <CheckCircle className="h-3 w-3 mr-1" /> Valid
                          </Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
                
                {expiringDocs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No documents with expiry dates found.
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
