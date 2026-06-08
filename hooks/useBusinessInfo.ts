"use client"

import { useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

export type TableName = 
  | 'biz_company_details'
  | 'biz_lease_property'
  | 'biz_banking_epos'
  | 'biz_third_party'
  | 'biz_suppliers'
  | 'biz_vehicles'
  | 'biz_utilities'
  | 'biz_accountants'
  | 'biz_legal_reps'
  | 'biz_licensing'
  | 'biz_websites'
  | 'biz_maintenance'

export function useBusinessInfo<T = any>(tableName: TableName) {
  const { user } = useAuth()
  const supabase = createClient()
  
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    
    try {
      const { data: result, error: err } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false })

      if (err) throw err
      setData(result as any || [])
    } catch (err: any) {
      console.error(`Error fetching ${tableName}:`, err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase, tableName])

  const addRecord = async (payload: Partial<T>) => {
    if (!user) throw new Error("Must be logged in to add record")
    
    // Auto-inject branch if it's a branched table and user is not admin
    let finalPayload = { ...payload }
    if (user.role !== 'admin' && user.branch && !('branch' in finalPayload)) {
      (finalPayload as any).branch = user.branch
    }

    const { data: result, error: err } = await supabase
      .from(tableName)
      .insert([finalPayload as any])
      .select()
      .single()
      
    if (err) throw err
    setData(prev => [result as any, ...prev])
    return result
  }

  const updateRecord = async (id: string, payload: Partial<T>) => {
    const { data: result, error: err } = await supabase
      .from(tableName)
      .update(payload as any)
      .eq('id', id)
      .select()
      .single()

    if (err) throw err
    setData(prev => prev.map(item => (item as any).id === id ? result as any : item))
    return result
  }

  const deleteRecord = async (id: string) => {
    const { error: err } = await supabase
      .from(tableName)
      .delete()
      .eq('id', id)

    if (err) throw err
    setData(prev => prev.filter(item => (item as any).id !== id))
  }

  return {
    data,
    loading,
    error,
    fetchData,
    addRecord,
    updateRecord,
    deleteRecord
  }
}
