"use client"

import { useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

export interface TrainingModule {
  id: string
  title: string
  description: string | null
  is_certified: boolean
  validity_months: number | null
  created_at: string
}

export interface UserTraining {
  id: string
  user_id: string
  module_id: string
  assigned_by: string | null
  assigned_at: string
  due_date: string | null
  completed_at: string | null
  expires_at: string | null
  status: 'pending' | 'completed'
  certificate_url: string | null
  
  // Joined fields
  profiles?: {
    full_name: string | null
    email: string
    branch: string | null
    role: string
  }
  training_modules?: TrainingModule
}

export function useTraining() {
  const { user } = useAuth()
  const supabase = createClient()
  
  const [modules, setModules] = useState<TrainingModule[]>([])
  const [userTrainings, setUserTrainings] = useState<UserTraining[]>([])
  const [loading, setLoading] = useState(false)

  const fetchModules = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('training_modules')
        .select('*')
        .order('title')
        
      if (error) throw error
      setModules(data || [])
    } catch (err) {
      console.error("Error fetching training modules:", err)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const fetchUserTrainings = useCallback(async (allStores = false) => {
    if (!user) return
    setLoading(true)
    
    try {
      let query = supabase
        .from('user_trainings')
        .select(`
          *,
          profiles!user_trainings_user_id_fkey (full_name, email, branch, role),
          training_modules (*)
        `)
        .order('assigned_at', { ascending: false })

      if (!allStores && user.role !== 'admin') {
        // If it's a manager, maybe they only see their branch. 
        // For now, if allStores is false, we just get their own.
        // If they want to see their store's staff, we'd need a more complex query.
        // Let's keep it simple: if not allStores, just fetch for the current user.
        query = query.eq('user_id', user.user_id)
      }

      const { data, error } = await query
      if (error) throw error
      setUserTrainings(data as any || [])
    } catch (err) {
      console.error("Error fetching user trainings:", err)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const createModule = async (payload: Partial<TrainingModule>) => {
    const { data, error } = await supabase
      .from('training_modules')
      .insert([payload])
      .select()
      .single()
      
    if (error) throw error
    setModules(prev => [...prev, data])
    return data
  }

  const assignTraining = async (module_id: string, user_ids: string[], due_date: string | null) => {
    if (!user) throw new Error("Must be logged in to assign training")
    
    const payloads = user_ids.map(uid => ({
      user_id: uid,
      module_id,
      assigned_by: user.user_id,
      due_date,
      status: 'pending'
    }))

    const { error } = await supabase
      .from('user_trainings')
      .insert(payloads)
      
    if (error) throw error
    await fetchUserTrainings(true) // Refresh list
  }

  const completeTraining = async (training_id: string, validity_months: number | null) => {
    // Calculate expiry date if applicable
    let expires_at = null
    if (validity_months) {
      const date = new Date()
      date.setMonth(date.getMonth() + validity_months)
      expires_at = date.toISOString()
    }

    const { error } = await supabase
      .from('user_trainings')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        expires_at
      })
      .eq('id', training_id)

    if (error) throw error
    await fetchUserTrainings() // Refresh list
  }

  return {
    modules,
    userTrainings,
    loading,
    fetchModules,
    fetchUserTrainings,
    createModule,
    assignTraining,
    completeTraining
  }
}
