"use client"

import { useState, useEffect, useCallback } from "react"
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

export const normalizeBranch = (branch: string | null): string | null => {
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
          
          const rawRole = profile?.role || roleMap[email] || 'staff'
          const role = (rawRole === 'owner' ? 'admin' : rawRole) as UserRole
          const authUser: AuthUser = {
            user_id: supabaseUser.id,
            email,
            role,
            name: profile?.full_name || supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
            branch: normalizeBranch(profile?.branch || null)
          }

          // Sync to localStorage — include branch so pages can read it synchronously
          localStorage.setItem('ranna_role', role)
          localStorage.setItem('ranna_user', JSON.stringify({ email, role, name: authUser.name, branch: authUser.branch }))
          localStorage.setItem('ranna_auth', JSON.stringify({ email, role, name: authUser.name, branch: authUser.branch }))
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

        const rawRole = profile?.role || roleMap[email] || 'staff'
        const role = (rawRole === 'owner' ? 'admin' : rawRole) as UserRole
        const authUser: AuthUser = {
          user_id: supabaseUser.id,
          email,
          role,
          name: profile?.full_name || supabaseUser.user_metadata?.full_name || email.split('@')[0] || 'User',
          branch: normalizeBranch(profile?.branch || null)
        }

        localStorage.setItem('ranna_role', role)
        localStorage.setItem('ranna_user', JSON.stringify({ email, role, name: authUser.name, branch: authUser.branch }))
        localStorage.setItem('ranna_auth', JSON.stringify({ email, role, name: authUser.name, branch: authUser.branch }))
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
      // 5-second timeout prevents hanging on slow/unreachable network
      await Promise.race([
        supabase.auth.signOut(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("signout timeout")), 5000)
        ),
      ])
    } catch (err) {
      console.warn("Supabase signout failed, clearing local session anyway", err)
    } finally {
      localStorage.removeItem("ranna_auth")
      localStorage.removeItem("ranna_user")
      localStorage.removeItem("ranna_role")
      localStorage.removeItem("role")
      try {
        const keysToRemove: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key && (key.startsWith("sb-") || key.includes("auth-token") || key.includes("supabase"))) {
            keysToRemove.push(key)
          }
        }
        keysToRemove.forEach(k => localStorage.removeItem(k))
      } catch {}
      setUser(null)
      window.location.href = "/login"
    }
  }, [])

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      const supabaseUser = session.user
      const email = supabaseUser.email || ""
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', supabaseUser.id).single()
      
      const rawRole = profile?.role || roleMap[email] || 'staff'
      const role = (rawRole === 'owner' ? 'admin' : rawRole) as UserRole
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
