"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export type UserRole = "owner" | "manager" | "staff" | "admin"

export interface AuthUser {
  email: string
  role: UserRole
  name: string
  branch: string | null
}

const roleMap: Record<string, UserRole> = {
  'admin@ranna.co.uk': 'owner',
  'manager@ranna.co.uk': 'manager',
  'staff@ranna.co.uk': 'staff',
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    // Initialize auth from session
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          const supabaseUser = session.user
          const email = supabaseUser.email || ""
          const role = roleMap[email] || 'staff'
          const authUser: AuthUser = {
            email,
            role,
            name: supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
            branch: null
          }

          // Sync to localStorage
          localStorage.setItem('ranna_role', role)
          localStorage.setItem('ranna_user', JSON.stringify({ email, role, name: authUser.name }))
          localStorage.setItem('ranna_auth', JSON.stringify({ email, role, name: authUser.name }))
          localStorage.setItem('role', role)

          setUser(authUser)
        } else {
          setUser(null)
        }
      } catch (err) {
        console.error("Error initializing auth:", err)
      } finally {
        setLoading(false)
      }
    }

    initAuth()

    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const supabaseUser = session.user
        const email = supabaseUser.email || ""
        const role = roleMap[email] || 'staff'
        const authUser: AuthUser = {
          email,
          role,
          name: supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
          branch: null
        }

        localStorage.setItem('ranna_role', role)
        localStorage.setItem('ranna_user', JSON.stringify({ email, role, name: authUser.name }))
        localStorage.setItem('ranna_auth', JSON.stringify({ email, role, name: authUser.name }))
        localStorage.setItem('role', role)

        setUser(authUser)
      } else {
        setUser(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    
    // Clear credentials locally
    localStorage.removeItem("ranna_auth")
    localStorage.removeItem("ranna_user")
    localStorage.removeItem("ranna_role")
    localStorage.removeItem("role")
    document.cookie = `ranna_auth=; path=/; max-age=0`
    
    setUser(null)
    router.push("/login")
  }, [router])

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      const supabaseUser = session.user
      const email = supabaseUser.email || ""
      const role = roleMap[email] || 'staff'
      setUser({
        email,
        role,
        name: supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
        branch: null
      })
    } else {
      setUser(null)
    }
  }, [])

  return { user, loading, signOut, refresh }
}
