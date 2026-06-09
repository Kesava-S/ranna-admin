"use client"

import { useEffect, useState } from "react"
import { useStaffRecords, useOnboarding, DEFAULT_ONBOARDING_STEPS, type StaffRecord, type OnboardingStep } from "@/hooks/useHR"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { toast } from "sonner"
import {
  ChevronDown, ChevronRight, Search, Plus, Trash2,
  ClipboardCheck, Users, CheckCircle2, Clock, AlertCircle,
} from "lucide-react"

export default function OnboardingPage() {
  const { user } = useAuth()
  const { staff, loading: staffLoading, fetchStaff } = useStaffRecords()
  const { steps, loading: stepsLoading, fetchSteps, initializeSteps, toggleStep, addStep, deleteStep } = useOnboarding()

  const [search, setSearch] = useState("")
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null)
  const [addStepModal, setAddStepModal] = useState<{ open: boolean; userId: string } | null>(null)
  const [newStepName, setNewStepName] = useState("")
  const [newStepCategory, setNewStepCategory] = useState("General")
  const [initializing, setInitializing] = useState<string | null>(null)

  useEffect(() => {
    fetchStaff()
    fetchSteps()
  }, [fetchStaff, fetchSteps])

  const getStaffSteps = (userId: string) => steps.filter(s => s.user_id === userId)

  const getOnboardingPct = (userId: string) => {
    const userSteps = getStaffSteps(userId)
    if (userSteps.length === 0) return 0
    const completed = userSteps.filter(s => s.is_completed).length
    return Math.round((completed / userSteps.length) * 100)
  }

  const filteredStaff = staff.filter(s => {
    if (!search) return true
    return (s.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  })

  const totalStaff = staff.length
  const fullyOnboarded = staff.filter(s => getOnboardingPct(s.user_id) === 100).length
  const inProgress = staff.filter(s => {
    const pct = getOnboardingPct(s.user_id)
    return pct > 0 && pct < 100
  }).length
  const notStarted = staff.filter(s => getStaffSteps(s.user_id).length === 0).length

  const handleInitialize = async (userId: string) => {
    setInitializing(userId)
    try {
      await initializeSteps(userId)
      toast.success("Onboarding steps initialized")
    } catch (err: any) {
      toast.error(err.message || "Failed to initialize steps")
    } finally {
      setInitializing(null)
    }
  }

  const handleToggle = async (stepId: string, completed: boolean) => {
    try {
      await toggleStep(stepId, completed)
    } catch (err: any) {
      toast.error(err.message || "Failed to update step")
    }
  }

  const handleAddStep = async () => {
    if (!addStepModal || !newStepName.trim()) return
    try {
      await addStep(addStepModal.userId, newStepName.trim(), newStepCategory)
      toast.success("Step added")
      setAddStepModal(null)
      setNewStepName("")
      setNewStepCategory("General")
    } catch (err: any) {
      toast.error(err.message || "Failed to add step")
    }
  }

  const handleDeleteStep = async (stepId: string) => {
    try {
      await deleteStep(stepId)
      toast.success("Step removed")
    } catch (err: any) {
      toast.error(err.message || "Failed to delete step")
    }
  }

  const loading = staffLoading || stepsLoading

  return (
    <div className="space-y-6">
      <PageHeader title="Onboarding Tracker" description="Track new starter onboarding progress across all stores." />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center"><Users className="h-4 w-4 text-primary" /></div>
              <div><p className="text-2xl font-bold">{totalStaff}</p><p className="text-xs text-muted-foreground">Total Staff</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/10 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>
              <div><p className="text-2xl font-bold">{fullyOnboarded}</p><p className="text-xs text-muted-foreground">Fully Onboarded</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-blue-500/10 flex items-center justify-center"><Clock className="h-4 w-4 text-blue-600" /></div>
              <div><p className="text-2xl font-bold">{inProgress}</p><p className="text-xs text-muted-foreground">In Progress</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center"><AlertCircle className="h-4 w-4 text-amber-600" /></div>
              <div><p className="text-2xl font-bold">{notStarted}</p><p className="text-xs text-muted-foreground">Not Started</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative w-full md:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search staff..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      {/* Staff List */}
      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : (
        <div className="space-y-3">
          {filteredStaff.map(s => {
            const userSteps = getStaffSteps(s.user_id)
            const pct = getOnboardingPct(s.user_id)
            const isExpanded = expandedUserId === s.user_id
            const completedCount = userSteps.filter(st => st.is_completed).length

            // Group steps by category
            const stepsByCategory: Record<string, OnboardingStep[]> = {}
            userSteps.forEach(st => {
              const cat = st.step_category || "General"
              if (!stepsByCategory[cat]) stepsByCategory[cat] = []
              stepsByCategory[cat].push(st)
            })

            return (
              <Card key={s.user_id} className="overflow-hidden">
                <button
                  className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedUserId(isExpanded ? null : s.user_id)}
                >
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                    {(s.full_name || s.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium">{s.full_name || "Unnamed"}</p>
                      <Badge variant="secondary" className="text-xs capitalize">{s.role}</Badge>
                      <span className="text-xs text-muted-foreground">{s.branch || "No branch"}</span>
                    </div>
                    {userSteps.length > 0 ? (
                      <div className="mt-2 flex items-center gap-3">
                        <Progress value={pct} className="h-1.5 flex-1 max-w-[200px]" />
                        <span className="text-xs text-muted-foreground">{completedCount}/{userSteps.length} steps · {pct}%</span>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1">No onboarding steps configured</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {pct === 100 && <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">Complete</Badge>}
                    {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t px-5 py-4 bg-muted/5">
                    {userSteps.length === 0 ? (
                      <div className="text-center py-6">
                        <ClipboardCheck className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                        <p className="text-sm text-muted-foreground mb-3">No onboarding steps yet</p>
                        <Button size="sm" onClick={() => handleInitialize(s.user_id)} disabled={initializing === s.user_id}>
                          {initializing === s.user_id ? "Initializing..." : "Initialize Default Steps"}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(stepsByCategory).map(([category, catSteps]) => (
                          <div key={category}>
                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{category}</h4>
                            <div className="space-y-1">
                              {catSteps.map(step => (
                                <div key={step.id} className="flex items-center gap-3 py-1.5 px-2 rounded hover:bg-muted/30 group">
                                  <Checkbox
                                    checked={step.is_completed}
                                    onCheckedChange={(checked) => handleToggle(step.id, !!checked)}
                                    disabled={user?.role !== 'admin' && user?.role !== 'manager'}
                                  />
                                  <span className={`text-sm flex-1 ${step.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                                    {step.step_name}
                                  </span>
                                  {step.completed_at && (
                                    <span className="text-[10px] text-muted-foreground">
                                      {new Date(step.completed_at).toLocaleDateString()}
                                    </span>
                                  )}
                                  {user?.role === 'admin' && (
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"
                                      onClick={() => handleDeleteStep(step.id)}>
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}

                        {user?.role === 'admin' && (
                          <Button variant="outline" size="sm" className="mt-2"
                            onClick={() => setAddStepModal({ open: true, userId: s.user_id })}>
                            <Plus className="h-3 w-3 mr-1" /> Add Custom Step
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}

          {filteredStaff.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">No staff found.</div>
          )}
        </div>
      )}

      {/* Add Step Modal */}
      <Dialog open={!!addStepModal} onOpenChange={o => { if (!o) setAddStepModal(null) }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Onboarding Step</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Step Name</Label>
              <Input value={newStepName} onChange={e => setNewStepName(e.target.value)} placeholder="e.g. Uniform collected" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={newStepCategory} onValueChange={setNewStepCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Documentation">Documentation</SelectItem>
                  <SelectItem value="Setup">Setup</SelectItem>
                  <SelectItem value="Induction">Induction</SelectItem>
                  <SelectItem value="Training">Training</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddStepModal(null)}>Cancel</Button>
            <Button onClick={handleAddStep} disabled={!newStepName.trim()}>Add Step</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
