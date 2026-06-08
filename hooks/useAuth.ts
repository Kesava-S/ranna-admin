"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export type UserRole = "admin" | "manager" | "staff"

export interface AuthUser {
  user_id: string
  email: string
  role: UserRole
  name: string
  branch: string | null
}

const roleMap: Record<string, UserRole> = {
  'admin@ranna.co.uk': 'admin',
  'manager@ranna.co.uk': 'manager',
  'staff@ranna.co.uk': 'staff',
}

const normalizeBranch = (branch: string | null) => {
  if (!branch) return null;
  const bLower = branch.toLowerCase();
  if (bLower.includes("bow")) return "Ranna 1 (BOW)";
  if (bLower.includes("dalston")) return "Ranna 2 (Dalston)";
  if (bLower.includes("old kent") && bLower.includes("cafe")) return "OLD KENT CAFÉ";
  if (bLower.includes("old kent") && bLower.includes("lounge")) return "OLD KENT LOUNGE";
  if (bLower.includes("old kent")) return "Ranna 3 (Old Kent)";
  if (bLower.includes("walthamstow")) return "Ranna 4 (Walthamstow)";
  if (bLower.includes("southwoodford") || bLower.includes("woodford")) return "Ranna 5 (Southwoodford)";
  return branch;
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
          const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', supabaseUser.id).single()
          
          const role = profile?.role || roleMap[email] || 'staff'
          const authUser: AuthUser = {
            user_id: supabaseUser.id,
            email,
            role,
            name: profile?.full_name || supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
            branch: normalizeBranch(profile?.branch || null)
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
        const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', supabaseUser.id).single()
        
        const role = profile?.role || roleMap[email] || 'staff'
        const authUser: AuthUser = {
          user_id: supabaseUser.id,
          email,
          role,
          name: profile?.full_name || supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
          branch: normalizeBranch(profile?.branch || null)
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
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (err) {
      console.warn("Supabase signout failed, clearing local session anyway", err)
    } finally {
      // Clear credentials locally
      localStorage.removeItem("ranna_auth")
      localStorage.removeItem("ranna_user")
      localStorage.removeItem("ranna_role")
      localStorage.removeItem("role")
      document.cookie = `ranna_auth=; path=/; max-age=0`
      
      // Deep clean localStorage of any Supabase tokens
      try {
        const keysToRemove: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key && (key.startsWith("sb-") || key.includes("auth-token") || key.includes("supabase"))) {
            keysToRemove.push(key)
          }
        }
        keysToRemove.forEach(k => localStorage.removeItem(k))
      } catch (e) {
        console.error("Failed to clear localStorage keys", e)
      }

      // Deep clean cookies of any Supabase tokens
      try {
        document.cookie.split(";").forEach(cookie => {
          const eqPos = cookie.indexOf("=")
          const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim()
          if (name.startsWith("sb-") || name.includes("auth-token") || name.includes("supabase")) {
            document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`
            // Try domain wildcard too
            document.cookie = `${name}=; path=/; domain=${window.location.hostname}; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`
          }
        })
      } catch (e) {
        console.error("Failed to clear cookies", e)
      }
      
      setUser(null)
      router.push("/login")
      
      // Force a hard reload to clear any residual memory state
      setTimeout(() => {
        window.location.href = "/login"
      }, 100)
    }
  }, [router])

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      const supabaseUser = session.user
      const email = supabaseUser.email || ""
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', supabaseUser.id).single()
      
      const role = profile?.role || roleMap[email] || 'staff'
      setUser({
        user_id: supabaseUser.id,
        email,
        role,
        name: profile?.full_name || supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
        branch: normalizeBranch(profile?.branch || null)
      })
    } else {
      setUser(null)
    }
  }, [])

  return { user, loading, signOut, refresh }
}
