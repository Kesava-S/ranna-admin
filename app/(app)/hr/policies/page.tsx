"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useDocuments, DOCUMENT_CATEGORIES } from "@/hooks/useDocuments"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import {
  Flag, ExternalLink, Search, ShieldCheck, Flame,
  Scale, BookOpen, AlertTriangle, CalendarDays,
} from "lucide-react"

const POLICY_TABS = [
  { key: "hs",       label: "H&S Policies",            icon: ShieldCheck,    categories: ["Building H&S certificates"] },
  { key: "fire",     label: "Fire Safety & Evacuation", icon: Flame,          categories: ["Building H&S certificates"] },
  { key: "equality", label: "Equality & Diversity",     icon: Scale,          categories: ["Company registration"] },
  { key: "handbook", label: "Staff Handbook",           icon: BookOpen,       categories: ["Other"] },
]

// Map policies by title keywords to determine their tab
function getTabForDocument(doc: { title: string; category: string }): string {
  const t = doc.title.toLowerCase()
  if (t.includes("risk assessment")) return "risk"
  if (t.includes("fire") || t.includes("evacuation")) return "fire"
  if (t.includes("equality") || t.includes("diversity") || t.includes("anti-bribery")) return "equality"
  if (t.includes("handbook")) return "handbook"
  if (t.includes("health") || t.includes("safety") || t.includes("h&s")) return "hs"
  // Fallback by category
  if (doc.category.toLowerCase().includes("h&s") || doc.category.toLowerCase().includes("safety")) return "hs"
  return "hs"
}

function HRPoliciesInner() {
  const searchParams = useSearchParams()
  const defaultCat = searchParams.get("cat") ?? "hs"
  const { user } = useAuth()
  const { documents, loading, fetchDocuments } = useDocuments()
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState(defaultCat)

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Filter documents that are HR/policy related
  const policyDocs = documents.filter(d => {
    const t = d.title.toLowerCase()
    return (t.includes("policy") || t.includes("handbook") ||
      t.includes("fire") || t.includes("safety") || t.includes("equality") || t.includes("diversity") ||
      t.includes("h&s") || t.includes("anti-bribery") || t.includes("evacuation") ||
      d.category === "Building H&S certificates" || d.category === "Company registration") &&
      !t.includes("risk assessment")
  })

  const getTabDocs = (tabKey: string) => {
    return policyDocs.filter(d => {
      const matchesTab = getTabForDocument(d) === tabKey
      const matchesSearch = !search || d.title.toLowerCase().includes(search.toLowerCase())
      return matchesTab && matchesSearch
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="HR Policy Library" description="Policy documents, risk assessments, and staff handbooks for all branches." />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4 flex-wrap h-auto gap-1">
          {POLICY_TABS.map(tab => {
            const count = getTabDocs(tab.key).length
            return (
              <TabsTrigger key={tab.key} value={tab.key} className="text-xs gap-1.5">
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
                <span className="text-muted-foreground ml-0.5">({count})</span>
              </TabsTrigger>
            )
          })}
        </TabsList>

        {POLICY_TABS.map(tab => {
          const tabDocs = getTabDocs(tab.key)
          const expired = tabDocs.filter(d => d.expires_at && new Date(d.expires_at) < new Date()).length

          return (
            <TabsContent key={tab.key} value={tab.key} className="space-y-4">
              {expired > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <Flag className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-800">{expired} expired {expired === 1 ? "document needs" : "documents need"} renewal.</p>
                </div>
              )}

              <div className="relative w-full md:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search policies..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
              </div>

              <Card>
                {loading ? (
                  <div className="p-4"><TableSkeleton rows={5} columns={5} /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                        <tr>
                          <th className="px-6 py-3 font-medium">Policy Name</th>
                          <th className="px-6 py-3 font-medium">Category</th>
                          <th className="px-6 py-3 font-medium">Branch</th>
                          <th className="px-6 py-3 font-medium">Expiry</th>
                          <th className="px-6 py-3 font-medium">Uploaded By</th>
                          <th className="px-6 py-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {tabDocs.map(doc => {
                          const isExpired = doc.expires_at && new Date(doc.expires_at) < new Date()
                          const isExpiringSoon = doc.expires_at && !isExpired && new Date(doc.expires_at) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

                          return (
                            <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                              <td className="px-6 py-4 font-medium">{doc.title}</td>
                              <td className="px-6 py-4 text-muted-foreground">{doc.category}</td>
                              <td className="px-6 py-4">
                                <Badge variant="outline" className="text-xs capitalize">{doc.branch || "All"}</Badge>
                              </td>
                              <td className="px-6 py-4">
                                {doc.expires_at ? (
                                  <span className={`flex items-center gap-1 text-xs ${isExpired ? 'text-red-600 font-medium' : isExpiringSoon ? 'text-amber-600 font-medium' : 'text-muted-foreground'}`}>
                                    <CalendarDays className="h-3 w-3" />
                                    {new Date(doc.expires_at).toLocaleDateString()}
                                    {isExpired && <Badge variant="destructive" className="text-[10px] ml-1 h-4">Expired</Badge>}
                                    {isExpiringSoon && <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-[10px] ml-1 h-4">Expiring</Badge>}
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted-foreground">No Expiry</span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-muted-foreground text-xs">{doc.profiles?.full_name || "Unknown"}</td>
                              <td className="px-6 py-4 text-right">
                                <Button variant="outline" size="sm" className="h-7 px-2 text-xs" asChild>
                                  <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-3 w-3 mr-1" /> View
                                  </a>
                                </Button>
                              </td>
                            </tr>
                          )
                        })}
                        {tabDocs.length === 0 && (
                          <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                              No {tab.label.toLowerCase()} found. Upload policies via the Document Vault.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}

export default function HRPoliciesPage() {
  return <Suspense><HRPoliciesInner /></Suspense>
}
