"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Profile } from "@/hooks/useStores"

export interface Role {
  name: string
  description: string | null
  is_system: boolean
  created_at: string
}

export interface RolePermission {
  id: string
  role_name: string
  section: string
  can_view: boolean
  can_edit: boolean
}

export function useUsers() {
  const [users, setUsers] = useState<Profile[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<RolePermission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const [usersRes, rolesRes, permsRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('roles').select('*').order('name'),
        supabase.from('role_permissions').select('*')
      ])

      if (usersRes.error) throw usersRes.error
      if (rolesRes.error) throw rolesRes.error
      if (permsRes.error) throw permsRes.error

      setUsers(usersRes.data || [])
      setRoles(rolesRes.data || [])
      setPermissions(permsRes.data || [])
    } catch (err: any) {
      console.error("Error fetching user data:", err)
      setError(err.message || "Failed to load user data")
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const updateUserProfile = async (userId: string, updates: Partial<Profile>) => {
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', userId)

    if (error) {
      console.error("Failed to update profile", error)
      throw error
    }
    
    // Optimistic update
    setUsers(users.map(u => u.user_id === userId ? { ...u, ...updates } : u))
  }

  const createRole = async (name: string, description: string) => {
    const { data, error } = await supabase
      .from('roles')
      .insert({ name: name.toLowerCase().trim(), description })
      .select()
      .single()

    if (error) throw error
    setRoles([...roles, data])
    return data
  }

  const deleteRole = async (name: string) => {
    const { error } = await supabase
      .from('roles')
      .delete()
      .eq('name', name)
      .eq('is_system', false) // Extra safety check

    if (error) throw error
    setRoles(roles.filter(r => r.name !== name))
    setPermissions(permissions.filter(p => p.role_name !== name))
  }

  const setPermission = async (role_name: string, section: string, can_view: boolean, can_edit: boolean) => {
    const res = await fetch('/api/roles/permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role_name, section, can_view, can_edit })
    })

    const result = await res.json()
    if (!res.ok) {
      throw new Error(result.error || result.details || "Failed to update permission")
    }

    const { data } = result
    
    // Update local state
    setPermissions(prev => {
      const exists = prev.find(p => p.role_name === role_name && p.section === section)
      if (exists) {
        return prev.map(p => p.role_name === role_name && p.section === section ? data : p)
      } else {
        return [...prev, data]
      }
    })
  }

  return {
    users,
    roles,
    permissions,
    loading,
    error,
    refetch: fetchAll,
    updateUserProfile,
    createRole,
    deleteRole,
    setPermission
  }
}
