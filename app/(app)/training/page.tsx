"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatDate } from "@/lib/utils"
import { GraduationCap, CheckCircle, Play, Users } from "lucide-react"
import { toast } from "sonner"
import type { TrainingModule, TrainingCompletion } from "@/types/database"

export default function TrainingPage() {
  const { user } = useAuth()
  const { selectedBranch } = useBranch()
  const [modules, setModules] = useState<TrainingModule[]>([])
  const [completions, setCompletions] = useState<TrainingCompletion[]>([])
  const [staffCompletions, setStaffCompletions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filterRole, setFilterRole] = useState("all")
  const supabase = createClient()

  useEffect(() => { if (user) fetchData() }, [user, selectedBranch])

  const fetchData = async () => {
    setLoading(true)
    const { data: mods } = await supabase.from("training_modules").select("*").order("title")
    setModules(mods || [])

    // Get my completions (if staff)
    if (user?.role === "staff") {
      const { data: profile } = await supabase
        .from("staff_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single()

      if (profile) {
        const { data: comps } = await supabase
          .from("training_completions")
          .select("*, training_modules(title, role_target)")
          .eq("staff_id", profile.id)
        setCompletions(comps || [])
      }
    }

    // Manager view: completions by branch staff
    if (user?.role !== "staff" && selectedBranch) {
      const { data: branchStaff } = await supabase
        .from("staff_profiles")
        .select("id, role_title, users(name)")
        .eq("branch_id", selectedBranch.id)

      if (branchStaff) {
        const staffWithComps = await Promise.all(
          branchStaff.map(async (sp) => {
            const { data: comps } = await supabase
              .from("training_completions")
              .select("*, training_modules(title)")
              .eq("staff_id", sp.id)
            const completed = (comps || []).filter((c) => c.acknowledged).length
            const total = mods?.length || 0
            return { ...sp, completed, total, completions: comps || [] }
          })
        )
        setStaffCompletions(staffWithComps)
      }
    }

    setLoading(false)
  }

  const acknowledgeModule = async (moduleId: string) => {
    const { data: profile } = await supabase.from("staff_profiles").select("id").eq("user_id", user!.id).single()
    if (!profile) return

    const existing = completions.find((c) => c.module_id === moduleId)
    if (existing) {
      await supabase.from("training_completions").update({ acknowledged: true, completed_at: new Date().toISOString() }).eq("id", existing.id)
    } else {
      await supabase.from("training_completions").insert({ staff_id: profile.id, module_id: moduleId, acknowledged: true, completed_at: new Date().toISOString() })
    }
    toast.success("Module marked as complete")
    fetchData()
  }

  const filteredModules = filterRole === "all" ? modules : modules.filter((m) => m.role_target === filterRole || m.role_target === "All")

  return (
    <div>
      <PageHeader title="Training Centre" description="Complete mandatory training modules and track team progress" />

      <Tabs defaultValue={user?.role === "staff" ? "my-training" : "overview"}>
        <TabsList className="mb-4">
          {user?.role === "staff" && <TabsTrigger value="my-training">My Training</TabsTrigger>}
          {user?.role !== "staff" && <TabsTrigger value="overview">Team Overview</TabsTrigger>}
          <TabsTrigger value="modules">All Modules</TabsTrigger>
        </TabsList>

        {/* Staff: My Training */}
        <TabsContent value="my-training">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-48 rounded-xl" />)
            ) : modules.map((mod) => {
              const comp = completions.find((c) => c.module_id === mod.id)
              return (
                <Card key={mod.id} className={comp?.acknowledged ? "border-green-200" : ""}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary" className="text-xs mb-2">{mod.role_target}</Badge>
                      {comp?.acknowledged && <CheckCircle className="h-5 w-5 text-green-500" />}
                    </div>
                    <CardTitle className="text-sm leading-tight">{mod.title}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2">{mod.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {mod.video_url && (
                      <Button size="sm" variant="outline" className="w-full mb-2" asChild>
                        <a href={mod.video_url} target="_blank" rel="noopener noreferrer">
                          <Play className="h-3.5 w-3.5 mr-1" /> Watch Video
                        </a>
                      </Button>
                    )}
                    {!comp?.acknowledged ? (
                      <Button size="sm" className="w-full" onClick={() => acknowledgeModule(mod.id)}>
                        <CheckCircle className="h-3.5 w-3.5 mr-1" /> Mark Complete
                      </Button>
                    ) : (
                      <p className="text-xs text-center text-green-600 font-medium">
                        ✓ Completed {formatDate(comp.completed_at)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Manager: Team Overview */}
        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" /> Staff Training Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : staffCompletions.length === 0 ? (
                <EmptyState icon={GraduationCap} title="No staff found" description="Add staff profiles to track their training." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Completion</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staffCompletions.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{(s as any).users?.name || "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{s.role_title}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-muted rounded-full h-2 max-w-[100px]">
                              <div
                                className="bg-primary h-2 rounded-full"
                                style={{ width: `${s.total > 0 ? (s.completed / s.total) * 100 : 0}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground">{s.completed}/{s.total}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {s.completed === s.total
                            ? <Badge variant="success">Complete</Badge>
                            : s.completed === 0
                              ? <Badge variant="danger">Not Started</Badge>
                              : <Badge variant="warning">In Progress</Badge>
                          }
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Modules */}
        <TabsContent value="modules">
          <div className="flex justify-end mb-4">
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {["All", "Kitchen", "Front", "Driver", "Manager"].map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((mod) => (
              <Card key={mod.id}>
                <CardHeader className="pb-2">
                  <Badge variant="secondary" className="w-fit text-xs">{mod.role_target}</Badge>
                  <CardTitle className="text-sm leading-tight mt-2">{mod.title}</CardTitle>
                  <CardDescription className="text-xs">{mod.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {mod.video_url && (
                    <Button size="sm" variant="outline" className="w-full" asChild>
                      <a href={mod.video_url} target="_blank" rel="noopener noreferrer">
                        <Play className="h-3.5 w-3.5 mr-1" /> Watch Video
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
