"use client"

import { useState } from "react"
import { Upload, Calendar } from "lucide-react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { BRANCHES, STORE_ITEMS } from "@/lib/mock-data"

export default function StoreDisplayPage() {
  const { user } = useAuth()
  const { storeChecks, updateStoreCheck } = useMockData()
  const [confirmSignoff, setConfirmSignoff] = useState<string | null>(null)

  const visibleBranches = user?.role === "admin"
    ? BRANCHES
    : BRANCHES.filter(b => b.name === user?.branch)

  const getCheck = (itemId: string) =>
    storeChecks[itemId] ?? { status: "Missing" as const, last_checked: "", photo: null }

  const pct = () => {
    const displayed = STORE_ITEMS.filter(item => getCheck(item.id).status === "Displayed").length
    return Math.round((displayed / STORE_ITEMS.length) * 100)
  }

  const handleSignoff = (branchName: string) => {
    STORE_ITEMS.forEach(item => {
      updateStoreCheck(item.id, branchName, { status: "Displayed" })
    })
    toast.success(`Monthly sign-off completed for ${branchName} by ${user?.name}`)
    setConfirmSignoff(null)
  }

  return (
    <div>
      <PageHeader title="D — Store Display" description="Poster & Signage Checklist — 44 required items" />

      <Tabs defaultValue={visibleBranches[0]?.name}>
        <TabsList className="mb-4 flex-wrap h-auto gap-1">
          {visibleBranches.map(b => (
            <TabsTrigger key={b.id} value={b.name} className="text-xs">{b.name}</TabsTrigger>
          ))}
        </TabsList>

        {visibleBranches.map(branch => {
          const p = pct()
          const displayed  = STORE_ITEMS.filter(i => getCheck(i.id).status === "Displayed").length
          const missing    = STORE_ITEMS.filter(i => getCheck(i.id).status === "Missing").length
          const replacing  = STORE_ITEMS.filter(i => getCheck(i.id).status === "Needs Replacing").length

          return (
            <TabsContent key={branch.id} value={branch.name}>
              {/* Summary bar */}
              <div className="mb-4 p-4 border rounded-lg bg-white space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-semibold">{branch.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {displayed} displayed · {missing} missing · {replacing} needs replacing
                    </p>
                  </div>
                  {user?.role !== "staff" && (
                    <Button variant="outline" size="sm" onClick={() => setConfirmSignoff(branch.name)}>
                      <Calendar className="h-4 w-4 mr-1" /> Monthly Sign-Off
                    </Button>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Display compliance</span>
                    <span>{p}%</span>
                  </div>
                  <Progress value={p} className="h-2" />
                </div>
              </div>

              {/* Item table */}
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Poster / Sign</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Category</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Last Checked</th>
                        {user?.role !== "staff" && (
                          <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {STORE_ITEMS.map(item => {
                        const check = getCheck(item.id)
                        return (
                          <tr key={item.id} className="hover:bg-muted/20">
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{item.name}</span>
                                {item.required && <Badge variant="secondary" className="text-xs py-0 px-1.5">Req</Badge>}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-muted-foreground text-xs">{item.category}</td>
                            <td className="px-4 py-2.5"><StatusBadge status={check.status} /></td>
                            <td className="px-4 py-2.5 text-xs text-muted-foreground">{check.last_checked || "—"}</td>
                            {user?.role !== "staff" && (
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                  <Select
                                    defaultValue={check.status}
                                    onValueChange={v => {
                                      updateStoreCheck(item.id, branch.name, { status: v as any })
                                      toast.success("Status updated")
                                    }}
                                  >
                                    <SelectTrigger className="h-7 w-36 text-xs">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Displayed">Displayed</SelectItem>
                                      <SelectItem value="Missing">Missing</SelectItem>
                                      <SelectItem value="Needs Replacing">Needs Replacing</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <label className="cursor-pointer inline-flex">
                                    <Input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={e => {
                                        const file = e.target.files?.[0]
                                        if (file) {
                                          updateStoreCheck(item.id, branch.name, { photo: file.name })
                                          toast.success(`Photo attached: ${file.name}`)
                                        }
                                      }}
                                    />
                                    <Button variant="ghost" size="icon" className="h-7 w-7 pointer-events-none">
                                      <Upload className="h-3 w-3" />
                                    </Button>
                                  </label>
                                  {check.photo && (
                                    <span className="text-xs text-muted-foreground truncate max-w-[80px]" title={check.photo}>
                                      {check.photo}
                                    </span>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          )
        })}
      </Tabs>

      <ConfirmDialog
        open={!!confirmSignoff}
        onOpenChange={o => { if (!o) setConfirmSignoff(null) }}
        title="Monthly Sign-Off"
        description={`This will mark all ${STORE_ITEMS.length} items as "Displayed" for ${confirmSignoff} and record today's date. Continue?`}
        confirmLabel="Sign Off"
        onConfirm={() => confirmSignoff && handleSignoff(confirmSignoff)}
      />
    </div>
  )
}
