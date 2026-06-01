"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Flag, Upload, Eye, RefreshCw, CheckSquare } from "lucide-react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { UploadModal } from "@/components/shared/UploadModal"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { formatDate, getExpiryStatus } from "@/lib/utils"
import type { Document } from "@/lib/mock-data"

const SLUG_TO_CATEGORY: Record<string, string> = {
  "company-information":        "Company Information",
  "food-business-registration": "Food Business Registration",
  "insurance":                  "Insurance",
  "waste-carrier":              "Waste & Carrier",
  "building-hs-certificates":   "Building H&S Certificates",
  "banking-epos":               "Banking & EPOS",
  "web-copyright":              "Web & Copyright",
  "third-party-orders":         "Third Party Orders",
  "suppliers-vehicles":         "Suppliers & Vehicles",
  "utilities":                  "Utilities",
  "licensing":                  "Licensing",
}

const REQUIRED_DOCS: Record<string, string[]> = {
  "Company Information":        ["Companies House Certificate", "VAT Registration Certificate", "UTR Number Record"],
  "Food Business Registration": ["Food Business Registration Certificate", "Food Hygiene Rating Certificate"],
  "Insurance":                  ["Public Liability Insurance", "Employer Liability Insurance", "Product Liability Insurance"],
  "Waste & Carrier":            ["Waste Carrier Licence", "Waste Transfer Notes (last 2 years)"],
  "Building H&S Certificates":  ["Gas Safety Certificate", "Electrical Installation Report", "Fire Risk Assessment", "PAT Testing Certificate"],
  "Banking & EPOS":             ["Business Bank Account Mandate", "EPOS Contract"],
  "Web & Copyright":            ["Website Terms & Conditions", "Privacy Policy", "Cookie Policy"],
  "Third Party Orders":         ["Uber Eats Partnership Agreement", "Just Eat Registration Certificate", "Deliveroo Partnership Agreement", "Chef Online Registration"],
  "Suppliers & Vehicles":       ["Main Supplier Contracts", "Vehicle Insurance Certificate", "Vehicle MOT Records"],
  "Utilities":                  ["Gas Supply Agreement", "Electricity Supply Agreement", "Water Supply Agreement"],
  "Licensing":                  ["Premises Licence", "DPS Certificate", "Late Night Refreshment Licence"],
}

export default function LegalCategoryPage() {
  const params = useParams()
  const slug = typeof params.category === "string" ? params.category : ""
  const categoryName = SLUG_TO_CATEGORY[slug] ?? slug
  const requiredDocs = REQUIRED_DOCS[categoryName] ?? []

  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const { documents, addDocument } = useMockData()

  const [uploadOpen, setUploadOpen]     = useState(false)
  const [checklistOpen, setChecklistOpen] = useState(false)
  const [confirmId, setConfirmId]       = useState<string | null>(null)

  const filtered = documents.filter(d => {
    const catMatch = d.category === categoryName
    const branchMatch = user?.role === "admin"
      ? (selectedBranch ? d.branch === selectedBranch.name : true)
      : d.branch === user?.branch
    return catMatch && branchMatch
  })

  const missingDocs = requiredDocs.filter(name => !filtered.some(d => d.title.toLowerCase().includes(name.toLowerCase())))

  const columns: Column<Document>[] = [
    {
      key: "title", header: "Document Name", sortable: true,
      render: row => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{row.title}</span>
          {!row.file_url || row.file_url === "#" ? null : null}
        </div>
      ),
    },
    { key: "branch", header: "Branch", sortable: true },
    {
      key: "status", header: "Status",
      render: row => <StatusBadge status={row.expiry_date ? (getExpiryStatus(row.expiry_date) === "expired" ? "Expired" : getExpiryStatus(row.expiry_date) === "expiring" ? "Expiring Soon" : "Valid") : "Valid"} />,
    },
    {
      key: "expiry_date", header: "Expiry Date", sortable: true,
      render: row => row.expiry_date ? formatDate(row.expiry_date) : "No Expiry",
    },
    { key: "uploaded_by", header: "Uploaded By" },
    {
      key: "actions", header: "Actions",
      render: row => (
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="h-7 px-2 text-xs" asChild>
            <a href={row.file_url} target="_blank" rel="noreferrer"><Eye className="h-3 w-3 mr-1" />View</a>
          </Button>
          {user?.role !== "staff" && (
            <Button variant="outline" size="sm" className="h-7 px-2 text-xs"
              onClick={() => { setUploadOpen(true) }}>
              <RefreshCw className="h-3 w-3 mr-1" />Replace
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={`A — ${categoryName}`} description={`${filtered.length} document(s) · ${missingDocs.length} missing`}>
        {user?.role !== "staff" && (
          <Button size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4 mr-1" /> Upload Document
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => setChecklistOpen(true)}>
          <CheckSquare className="h-4 w-4 mr-1" /> New Branch Checklist
        </Button>
      </PageHeader>

      {missingDocs.length > 0 && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
          <Flag className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">Missing required documents:</p>
            <p className="text-xs text-amber-700">{missingDocs.join(", ")}</p>
          </div>
        </div>
      )}

      <DataTable
        data={filtered}
        columns={columns}
        emptyMessage={`No documents found for ${categoryName}.`}
        searchKeys={["title", "branch", "uploaded_by"]}
      />

      <UploadModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        categories={[categoryName]}
        defaultCategory={categoryName}
        defaultBranch={user?.branch ?? selectedBranch?.name}
        onUpload={doc => addDocument(doc as any)}
      />

      {/* New branch checklist modal */}
      <Dialog open={checklistOpen} onOpenChange={setChecklistOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Required Documents — {categoryName}</DialogTitle></DialogHeader>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {requiredDocs.map(name => {
              const exists = filtered.some(d => d.title.toLowerCase().includes(name.toLowerCase()))
              return (
                <div key={name} className="flex items-center gap-3 p-2 rounded-lg border">
                  <Checkbox checked={exists} disabled />
                  <span className={`text-sm ${exists ? "line-through text-muted-foreground" : "font-medium"}`}>{name}</span>
                  {!exists && <Badge variant="warning" className="ml-auto text-xs">Missing</Badge>}
                  {exists && <Badge variant="success" className="ml-auto text-xs">Done</Badge>}
                </div>
              )
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
