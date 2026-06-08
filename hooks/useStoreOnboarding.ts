import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export type OnboardingTask = {
  id: string
  category: string
  task_name: string
  is_active: boolean
}

export type OnboardingCheck = {
  id: string
  store_id: string
  task_id: string
  status: "Pending" | "Completed"
  completed_at: string | null
  completed_by: string | null
}

export function useStoreOnboarding(storeId: string | null) {
  const [tasks, setTasks] = useState<OnboardingTask[]>([])
  const [checks, setChecks] = useState<Record<string, OnboardingCheck>>({})
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchOnboarding = useCallback(async () => {
    if (!storeId) {
      setLoading(false)
      return
    }
    setLoading(true)

    const { data: tasksData, error: tasksError } = await supabase
      .from("store_onboarding_tasks")
      .select("*")
      .eq("is_active", true)
      .order("category")
      .order("task_name")

    if (tasksError) {
      console.error("Error fetching tasks:", tasksError)
    } else {
      setTasks(tasksData || [])
    }

    const { data: checksData, error: checksError } = await supabase
      .from("store_onboarding_checks")
      .select("*")
      .eq("store_id", storeId)

    if (checksError) {
      console.error("Error fetching checks:", checksError)
    } else {
      const checksMap: Record<string, OnboardingCheck> = {}
      if (checksData) {
        checksData.forEach((c: OnboardingCheck) => {
          checksMap[c.task_id] = c
        })
      }
      setChecks(checksMap)
    }

    setLoading(false)
  }, [storeId, supabase])

  useEffect(() => {
    fetchOnboarding()
  }, [fetchOnboarding])

  const toggleCheck = async (taskId: string, isCompleted: boolean) => {
    if (!storeId) return

    const newStatus = isCompleted ? "Completed" : "Pending"
    const completedAt = isCompleted ? new Date().toISOString() : null

    // Fetch user for completed_by
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id || null

    // Optimistic update
    setChecks(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        store_id: storeId,
        task_id: taskId,
        status: newStatus,
        completed_at: completedAt,
        id: prev[taskId]?.id || "temp-id",
        completed_by: userId
      }
    }))

    const { error } = await supabase
      .from("store_onboarding_checks")
      .upsert({
        store_id: storeId,
        task_id: taskId,
        status: newStatus,
        completed_at: completedAt,
        completed_by: userId
      }, { onConflict: "store_id,task_id" })

    if (error) {
      console.error("Error toggling check:", error)
      toast.error("Failed to update task status")
      fetchOnboarding() // Revert on error
    }
  }

  return { tasks, checks, loading, toggleCheck, refetch: fetchOnboarding }
}
