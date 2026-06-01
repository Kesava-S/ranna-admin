"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { Flag, Upload, Eye } from "lucide-react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { UploadModal } from "@/components/shared/UploadModal"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import type { HRPolicy } from "@/lib/mock-data"

const POLICY_CATEGORIES = [
  { key: "hs",       label: "H&S Policies",            filter: "H&S Policies" },
  { key: "fire",     label: "Fire Safety & Evacuation", filter: "Fire Safety & Evacuation" },
  { key: "equality", label: "Equality & Diversity",     filter: "Equality & Diversity" },
  { key: "handbook", label: "Staff Handbook",           filter: "Staff Handbook" },
  { key: "risk",     label: "Risk Assessments",         filter: "Risk Assessments" },
]

const ALL_CATEGORIES = POLICY_CATEGORIES.map(c => c.filter)

function HRPoliciesInner() {
  const searchParams = useSearchParams()
  const defaultCat = searchParams.get("cat") ?? "hs"
  const { user } = useAuth()
  const { hrPolicies, addDocument } = useMockData()
  const [uploadOpen, setUploadOpen] = useState(false)

  const columns: Column<HRPolicy>[] = [
    { key: "title",       header: "Policy Name",  sortable: true, render: row => <span className="font-medium">{row.title}</span> },
    { key: "category",    header: "Category",     sortable: true },
    { key: "branch",      header: "Branch",       sortable: true },
    { key: "status",      header: "Status",       render: row => <StatusBadge status={row.status} /> },
    { key: "expiry_date", header: "Expiry",       render: row => row.expiry_date ? formatDate(row.expiry_date) : "No Expiry" },
    { key: "uploaded_by", header: "Uploaded By" },
    {
      key: "actions", header: "Actions",
      render: row => (
        <Button variant="outline" size="sm" className="h-7 px-2 text-xs" asChild>
          <a href={row.file_url} target="_blank"><Eye className="h-3 w-3 mr-1" />View</a>
        </Button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="E.a — HR Policies" description="Policy documents for all branches">
        {user?.role !== "staff" && (
          <Button size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4 mr-1" /> Upload Policy
          </Button>
        )}
      </PageHeader>

      <Tabs defaultValue={defaultCat}>
        <TabsList className="mb-4 flex-wrap h-auto gap-1">
          {POLICY_CATEGORIES.map(cat => (
            <TabsTrigger key={cat.key} value={cat.key} className="text-xs">
              {cat.label}
              <span className="ml-1 text-muted-foreground">({hrPolicies.filter(p => p.category === cat.filter).length})</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {POLICY_CATEGORIES.map(cat => {
          const catPolicies = hrPolicies.filter(p => p.category === cat.filter)
          const expired = catPolicies.filter(p => p.status === "Expired").length
          return (
            <TabsContent key={cat.key} value={cat.key}>
              {expired > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <Flag className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-800">{expired} expired {expired === 1 ? "policy needs" : "policies need"} renewal.</p>
                </div>
              )}
              <DataTable
                data={catPolicies}
                columns={columns}
                emptyMessage={`No ${cat.label} policies found.`}
                searchKeys={["title", "branch", "uploaded_by"]}
              />
            </TabsContent>
          )
        })}
      </Tabs>

      <UploadModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        categories={ALL_CATEGORIES}
        onUpload={doc => { addDocument(doc as any); toast.success("Policy uploaded") }}
      />
    </div>
  )
}

export default function HRPoliciesPage() {
  return <Suspense><HRPoliciesInner /></Suspense>
}
