"use client"

import { useEffect } from "react"
import { useDocuments, DocumentRecord } from "@/hooks/useDocuments"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { FileText, FolderOpen, Store, ExternalLink } from "lucide-react"

export default function DocumentsByCategoryPage() {
  const { documents, loading, fetchDocuments } = useDocuments()

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Group documents by category
  const groupedDocs: Record<string, DocumentRecord[]> = documents.reduce((acc, doc) => {
    const key = doc.category || 'Uncategorized'
    if (!acc[key]) acc[key] = []
    acc[key].push(doc)
    return acc
  }, {} as Record<string, DocumentRecord[]>)

  // Sort categories alphabetically
  const sortedCategories = Object.keys(groupedDocs).sort((a, b) => a.localeCompare(b))

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Documents by Category" 
        description="Browse all compliance documents, leases, and certificates grouped by type." 
      />

      {loading ? (
        <Card className="p-4"><TableSkeleton rows={5} columns={3} /></Card>
      ) : sortedCategories.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          No documents found in the vault.
        </Card>
      ) : (
        <div className="space-y-8">
          {sortedCategories.map(category => (
            <Card key={category} className="overflow-hidden">
              <CardHeader className="bg-muted/30 border-b py-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FolderOpen className="h-5 w-5 text-primary" /> {category}
                  <Badge variant="secondary" className="ml-2">{groupedDocs[category].length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/5 border-b">
                      <tr>
                        <th className="px-6 py-3 font-medium">Document</th>
                        <th className="px-6 py-3 font-medium">Store</th>
                        <th className="px-6 py-3 font-medium">Expiry</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {groupedDocs[category].map((doc) => {
                        const isExpired = doc.expires_at && new Date(doc.expires_at) < new Date()
                        return (
                          <tr key={doc.id} className="hover:bg-muted/10 transition-colors">
                            <td className="px-6 py-3">
                              <div className="flex items-center gap-3">
                                <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                                <div>
                                  <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline flex items-center gap-1">
                                    {doc.title} <ExternalLink className="h-3 w-3 text-muted-foreground" />
                                  </a>
                                  <p className="text-xs text-muted-foreground mt-0.5">Uploaded by {doc.profiles?.full_name}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              {doc.branch ? (
                                <Badge variant="outline" className="capitalize"><Store className="h-3 w-3 mr-1" />{doc.branch}</Badge>
                              ) : (
                                <Badge variant="secondary">Company-wide</Badge>
                              )}
                            </td>
                            <td className="px-6 py-3 text-muted-foreground">
                              {doc.expires_at ? (
                                <span className={isExpired ? 'text-red-500 font-medium' : ''}>
                                  {new Date(doc.expires_at).toLocaleDateString()}
                                </span>
                              ) : '-'}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
