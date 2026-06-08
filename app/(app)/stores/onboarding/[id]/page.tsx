"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { useStores } from "@/hooks/useStores"
import { useStoreOnboarding } from "@/hooks/useStoreOnboarding"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, CheckCircle2 } from "lucide-react"

export default function StoreOnboardingChecklistPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { user } = useAuth()
  const resolvedParams = use(params)
  const storeId = resolvedParams.id

  const { stores, loading: loadingStores } = useStores()
  const { tasks, checks, loading: loadingOnboarding, toggleCheck } = useStoreOnboarding(storeId)

  const store = stores.find(s => s.id === storeId)

  // Derived onboarding stats
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => checks[t.id]?.status === "Completed").length
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Group tasks by category
  const groupedTasks = tasks.reduce((acc, task) => {
    if (!acc[task.category]) acc[task.category] = []
    acc[task.category].push(task)
    return acc
  }, {} as Record<string, typeof tasks>)

  if (loadingStores || loadingOnboarding) {
    return (
      <div className="p-8 flex justify-center items-center text-muted-foreground">
        Loading onboarding details...
      </div>
    )
  }

  if (!store) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4">
        <h2 className="text-xl font-semibold">Store not found</h2>
        <Button variant="outline" onClick={() => router.push("/stores/onboarding")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Store List
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/stores/onboarding")} className="text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Store List
        </Button>
      </div>

      <PageHeader 
        title={`${store.name} Onboarding`} 
        description={`Track the setup progress for this location.`}
      >
        <Badge variant={store.status === "Active" ? "default" : "secondary"} className="ml-2 text-sm">
          {store.status}
        </Badge>
      </PageHeader>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>New Store Onboarding Checklist</CardTitle>
              <CardDescription>Track the setup progress for {store.name}.</CardDescription>
            </div>
            <div className="w-full md:w-64 space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span>{progressPct}% Completed</span>
                <span>{completedTasks} / {totalTasks}</span>
              </div>
              <Progress value={progressPct} className="h-2" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {Object.entries(groupedTasks).map(([category, catTasks]) => (
            <div key={category} className="mb-6 last:mb-0">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {category}
              </h3>
              <div className="border rounded-lg divide-y bg-card">
                {catTasks.map(task => {
                  const isCompleted = checks[task.id]?.status === "Completed"
                  return (
                    <div key={task.id} className="flex items-center justify-between p-3 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <Checkbox 
                          id={task.id}
                          checked={isCompleted}
                          onCheckedChange={(checked) => toggleCheck(task.id, checked as boolean)}
                          disabled={user?.role === "staff"}
                        />
                        <label 
                          htmlFor={task.id} 
                          className={`text-sm font-medium leading-none cursor-pointer select-none ${isCompleted ? "text-muted-foreground line-through" : ""}`}
                        >
                          {task.task_name}
                        </label>
                      </div>
                      {isCompleted && (
                        <Badge variant="outline" className="text-[0.65rem] text-emerald-600 border-emerald-200 bg-emerald-50 px-1.5 py-0">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Done
                        </Badge>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
