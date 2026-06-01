"use client"

import { useState, useEffect, useCallback } from "react"
import { getStoredUser, logout as authLogout, type AuthUser } from "@/lib/auth"
import { useRouter } from "next/navigation"

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    setUser(getStoredUser())
    setLoading(false)
  }, [])

  const signOut = useCallback(() => {
    authLogout()
    setUser(null)
    router.push("/login")
  }, [router])

  const refresh = useCallback(() => {
    setUser(getStoredUser())
  }, [])

  return { user, loading, signOut, refresh }
}
