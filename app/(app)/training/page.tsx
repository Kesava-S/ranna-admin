"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { Play, CheckCircle, Users, Printer } from "lucide-react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TRAINING_MODULES, STAFF } from "@/lib/mock-data"
import { formatDate } from "@/lib/utils"

const ROLE_TABS = [
  { value: "All Staff",  label: "All Staff" },
  { value: "Kitchen",    label: "Kitchen" },
  { value: "Front",      label: "Front of House" },
  { value: "Driver",     label: "Delivery Driver" },
  { value: "Manager",    label: "Manager" },
  { value: "Head Chef",  label: "Head Chef" },
  { value: "External",   label: "External Certified" },
]

import { usePageLoad } from "@/hooks/usePageLoad"
import { TableSkeleton } from "@/components/shared/TableSkeleton"

function TrainingInner() {
  const searchParams = useSearchParams()
  const defaultRole = searchParams.get("role") ?? "All Staff"
  const { user } = useAuth()
  const { trainingCompletions, markTrainingComplete, acknowledgeTraining, staff } = useMockData()
  const isLoading = usePageLoad()

  const visibleStaff = user?.role === "admin"
    ? staff
    : staff.filter(s => s.branch === user?.branch)

  const getCompletion = (staffId: string, moduleId: string) =>
    trainingCompletions.find(tc => tc.staff_id === staffId && tc.module_id === moduleId)

  const staffPct = (staffId: string) => {
    const relevant = TRAINING_MODULES.filter(m => m.role_target === "All Staff" || m.role_target === "Kitchen")
    const completed = relevant.filter(m => getCompletion(staffId, m.id)?.acknowledged).length
    return relevant.length > 0 ? Math.round((completed / relevant.length) * 100) : 0
  }

  const exportTrainingRecord = () => {
    const html = `
      <html><head><title>Training Record</title>
      <style>body{font-family:Arial;padding:20px;} table{border-collapse:collapse;width:100%;} th,td{border:1px solid #ccc;padding:8px;text-align:left;} th{background:#f0f0f0;}</style>
      </head><body>
      <h2>Ranna Restaurant Group — Training Records</h2>
      <p>Generated: ${new Date().toLocaleDateString("en-GB")}</p>
      <table><thead><tr><th>Staff</th><th>Module</th><th>Completed</th><th>Acknowledged</th></tr></thead><tbody>
      ${trainingCompletions.map(tc => {
        const s = STAFF.find(s => s.id === tc.staff_id)
        const m = TRAINING_MODULES.find(m => m.id === tc.module_id)
        return `<tr><td>${s?.name ?? tc.staff_id}</td><td>${m?.title ?? tc.module_id}</td><td>${formatDate(tc.completed_at)}</td><td>${tc.acknowledged ? "Yes" : "No"}</td></tr>`
      }).join("")}
      </tbody></table></body></html>
    `
    const win = window.open("", "_blank")
    if (win) { win.document.write(html); win.document.close(); win.print() }
  }

  return (
    <div>
      <PageHeader title="Training" description={`${TRAINING_MODULES.length} modules across ${ROLE_TABS.length} role categories`}>
        <Button variant="outline" size="sm" onClick={exportTrainingRecord}>
          <Printer className="h-4 w-4 mr-1" /> Export Records
        </Button>
      </PageHeader>

      <Tabs defaultValue={defaultRole}>
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          {ROLE_TABS.map(t => (
            <TabsTrigger key={t.value} value={t.value} className="text-xs">
              {t.label}
              <span className="ml-1 text-muted-foreground">
                ({TRAINING_MODULES.filter(m => m.role_target === t.value).length})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : (
          ROLE_TABS.map(roleTab => {
            const modules = TRAINING_MODULES.filter(m => m.role_target === roleTab.value)
            return (
              <TabsContent key={roleTab.value} value={roleTab.value}>
              {/* Module cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                {modules.map(mod => (
                  <Card key={mod.id}>
                    <CardHeader className="pb-2">
                      <Badge variant="secondary" className="w-fit text-xs">{mod.role_target}</Badge>
                      <CardTitle className="text-sm leading-tight mt-2">{mod.title}</CardTitle>
                      <CardDescription className="text-xs line-clamp-2">{mod.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button size="sm" variant="outline" className="w-full" asChild>
                        <a href={mod.video_url} target="_blank" rel="noopener noreferrer">
                          <Play className="h-3.5 w-3.5 mr-1" /> Watch Video
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Staff completion tracking (manager/admin only) */}
              {user?.role !== "staff" && modules.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4" /> Staff Completion Tracking
                  </h3>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/40">
                          <tr>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Staff Member</th>
                            {modules.map(m => (
                              <th key={m.id} className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase max-w-[100px]">
                                <span className="truncate block max-w-[80px]" title={m.title}>{m.title.slice(0, 20)}{m.title.length > 20 ? "…" : ""}</span>
                              </th>
                            ))}
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Progress</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {visibleStaff.map(s => {
                            const completed = modules.filter(m => getCompletion(s.id, m.id)?.acknowledged).length
                            const pct = Math.round((completed / modules.length) * 100)
                            return (
                              <tr key={s.id} className="hover:bg-muted/20">
                                <td className="px-4 py-2.5 font-medium whitespace-nowrap">{s.name}</td>
                                {modules.map(m => {
                                  const comp = getCompletion(s.id, m.id)
                                  return (
                                    <td key={m.id} className="px-3 py-2.5 text-center">
                                      {comp?.acknowledged ? (
                                        <CheckCircle className="h-4 w-4 text-green-500 mx-auto" />
                                      ) : (
                                        <div className="flex flex-col gap-0.5 items-center">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-5 px-1 text-xs text-muted-foreground hover:text-foreground"
                                            onClick={() => { markTrainingComplete(s.id, m.id); toast.success(`${s.name} completed ${m.title}`) }}
                                          >
                                            Mark
                                          </Button>
                                        </div>
                                      )}
                                    </td>
                                  )
                                })}
                                <td className="px-4 py-2.5">
                                  <div className="flex items-center gap-2 min-w-[80px]">
                                    <Progress value={pct} className="h-1.5 flex-1" />
                                    <span className="text-xs text-muted-foreground whitespace-nowrap">{pct}%</span>
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>
          )
        }))}
      </Tabs>
    </div>
  )
}

export default function TrainingPage() {
  return <Suspense><TrainingInner /></Suspense>
}
