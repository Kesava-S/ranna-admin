"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_USER } from "@/lib/mock-data"
import type { UserProfile } from "@/types/database"

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(USE_MOCK ? MOCK_USER : null)
  const [loading, setLoading] = useState(!USE_MOCK)
  const supabase = USE_MOCK ? null : createClient()

  useEffect(() => {
    if (USE_MOCK) return

    const getUser = async () => {
      const { data: { user: authUser } } = await supabase!.auth.getUser()
      if (authUser) {
        const { data: profile } = await supabase!.from("users").select("*").eq("id", authUser.id).single()
        setUser(profile)
      }
      setLoading(false)
    }
    getUser()

    const { data: { subscription } } = supabase!.auth.onAuthStateChange(async (_, session) => {
      if (session?.user) {
        const { data: profile } = await supabase!.from("users").select("*").eq("id", session.user.id).single()
        setUser(profile)
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    if (USE_MOCK) { window.location.href = "/auth/login"; return }
    await supabase!.auth.signOut()
    window.location.href = "/auth/login"
  }

  return { user, loading, signOut }
}
