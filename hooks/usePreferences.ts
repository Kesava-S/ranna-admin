"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

export interface NotificationPreferences {
  user_id: string
  email_alerts: boolean
  push_notifications: boolean
  weekly_summary: boolean
  new_store_alerts: boolean
}

export function usePreferences() {
  const { user } = useAuth()
  const supabase = createClient()
  
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchPreferences = useCallback(async () => {
    if (!user) return
    
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.user_id)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 is "Results contain 0 rows"
        throw error
      }

      if (data) {
        setPreferences(data)
      } else {
        // Fallback default state if row doesn't exist yet
        setPreferences({
          user_id: user.user_id,
          email_alerts: true,
          push_notifications: false,
          weekly_summary: true,
          new_store_alerts: false
        })
      }
    } catch (err) {
      console.error("Failed to fetch preferences:", err)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  useEffect(() => {
    fetchPreferences()
  }, [fetchPreferences])

  const updatePreferences = async (updates: Partial<NotificationPreferences>) => {
    if (!user || !preferences) return

    const newPrefs = { ...preferences, ...updates, updated_at: new Date().toISOString() }
    
    // Optimistic update
    setPreferences(newPrefs)

    try {
      const { error } = await supabase
        .from('notification_preferences')
        .upsert({ 
          ...newPrefs,
          user_id: user.user_id
        })

      if (error) throw error
    } catch (err) {
      console.error("Failed to update preferences:", err)
      // Revert on failure
      fetchPreferences()
    }
  }

  return {
    preferences,
    loading,
    updatePreferences
  }
}
