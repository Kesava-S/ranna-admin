"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { Store, CheckCircle, AlertTriangle, XCircle, Save } from "lucide-react"
import { toast } from "sonner"
import type { StoreDisplayItem } from "@/types/database"

type CheckStatus = "displayed" | "missing" | "needs_replacing"

interface CheckEntry {
  item_id: string
  status: CheckStatus
  notes: string
}

export default function StoreDisplayPage() {
  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const [displayItems, setDisplayItems] = useState<StoreDisplayItem[]>([])
  const [existingChecks, setExistingChecks] = useState<Record<string, any>>({})
  const [checks, setChecks] = useState<Record<string, CheckEntry>>({})
  const [managerSignature, setManagerSignature] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [monthYear] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  })
  const supabase = createClient()

  useEffect(() => { if (user) fetchData() }, [user, selectedBranch])

  const fetchData = async () => {
    setLoading(true)
    const { data: items } = await supabase.from("store_display_items").select("*").order("category").order("name")
    setDisplayItems(items || [])

    if (selectedBranch) {
      const { data: checkData } = await supabase
        .from("store_display_checks")
        .select("*")
        .eq("branch_id", selectedBranch.id)
        .eq("month_year", monthYear)

      const checkMap: Record<string, any> = {}
      const initChecks: Record<string, CheckEntry> = {}
      ;(checkData || []).forEach((c) => {
        checkMap[c.item_id] = c
        initChecks[c.item_id] = { item_id: c.item_id, status: c.status, notes: c.notes || "" }
      })
      setExistingChecks(checkMap)
      setChecks(initChecks)
    }
    setLoading(false)
  }

  const updateCheck = (itemId: string, field: keyof CheckEntry, value: string) => {
    setChecks((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], item_id: itemId, status: prev[itemId]?.status || "displayed", notes: prev[itemId]?.notes || "", [field]: value },
    }))
  }

  const saveChecks = async () => {
    if (!selectedBranch) { toast.error("No branch selected"); return }
    if (!managerSignature) { toast.error("Manager signature required"); return }
    setSaving(true)

    for (const [itemId, check] of Object.entries(checks)) {
      const existing = existingChecks[itemId]
      if (existing) {
        await supabase.from("store_display_checks").update({
          status: check.status,
          notes: check.notes,
          manager_signature: managerSignature,
          checked_at: new Date().toISOString(),
        }).eq("id", existing.id)
      } else {
        await supabase.from("store_display_checks").insert({
          branch_id: selectedBranch.id,
          item_id: itemId,
          status: check.status,
          notes: check.notes,
          checked_by: user!.id,
          month_year: monthYear,
          manager_signature: managerSignature,
        })
      }
    }

    toast.success("Store display checklist saved")
    fetchData()
    setSaving(false)
  }

  const categories = [...new Set(displayItems.map((i) => i.category))]

  const statusIcon = (status?: CheckStatus) => {
    if (status === "displayed") return <CheckCircle className="h-4 w-4 text-green-500" />
    if (status === "needs_replacing") return <AlertTriangle className="h-4 w-4 text-amber-500" />
    if (status === "missing") return <XCircle className="h-4 w-4 text-red-500" />
    return null
  }

  const summary = {
    total: displayItems.length,
    displayed: Object.values(checks).filter((c) => c.status === "displayed").length,
    missing: Object.values(checks).filter((c) => c.status === "missing").length,
    needs_replacing: Object.values(checks).filter((c) => c.status === "needs_replacing").length,
  }

  return (
    <div>
      <PageHeader
        title="Store Display Checklist"
        description={`Monthly sign-off for required posters and signage — ${monthYear}`}
      >
        {user?.role !== "staff" && (
          <Button onClick={saveChecks} disabled={saving}>
            <Save className="h-4 w-4" /> Save & Sign Off
          </Button>
        )}
      </PageHeader>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Required", value: summary.total, color: "text-slate-700" },
          { label: "Displayed", value: summary.displayed, color: "text-green-600" },
          { label: "Missing", value: summary.missing, color: "text-red-600" },
          { label: "Needs Replacing", value: summary.needs_replacing, color: "text-amber-600" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => {
            const catItems = displayItems.filter((i) => i.category === cat)
            return (
              <Card key={cat}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{cat}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead className="w-48">Status</TableHead>
                        <TableHead className="hidden md:table-cell">Notes</TableHead>
                        <TableHead className="w-8">Req.</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {catItems.map((item) => {
                        const check = checks[item.id]
                        return (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {statusIcon(check?.status)}
                                <div>
                                  <p className="font-medium text-sm">{item.name}</p>
                                  {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={check?.status || ""}
                                onValueChange={(v) => updateCheck(item.id, "status", v)}
                                disabled={user?.role === "staff"}
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue placeholder="Select..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="displayed">✓ Displayed</SelectItem>
                                  <SelectItem value="needs_replacing">⚠ Needs Replacing</SelectItem>
                                  <SelectItem value="missing">✗ Missing</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Input
                                className="h-8 text-xs"
                                placeholder="Notes..."
                                value={check?.notes || ""}
                                onChange={(e) => updateCheck(item.id, "notes", e.target.value)}
                                disabled={user?.role === "staff"}
                              />
                            </TableCell>
                            <TableCell>
                              {item.required
                                ? <Badge variant="danger" className="text-xs">Required</Badge>
                                : <Badge variant="secondary" className="text-xs">Optional</Badge>
                              }
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )
          })}

          {/* Manager Sign-off */}
          {user?.role !== "staff" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Manager Sign-Off</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Manager Name / Signature</Label>
                  <Input
                    placeholder="Type your full name as signature"
                    value={managerSignature}
                    onChange={(e) => setManagerSignature(e.target.value)}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  By entering your name, you confirm that this store display checklist is accurate for {selectedBranch?.name} in {monthYear}.
                </p>
                <Button onClick={saveChecks} disabled={saving} className="w-full">
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save & Sign Off for This Month"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
