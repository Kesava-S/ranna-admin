"use client"

import { useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

export const DOCUMENT_CATEGORIES = [
  "Company registration",
  "Leases & property",
  "Insurance",
  "Food business registration",
  "Waste & carrier licences",
  "Building H&S certificates",
  "Allergy documents",
  "SFBB",
  "Pest control",
  "PAT test & electrical",
  "Other"
]

export interface DocumentRecord {
  id: string
  title: string
  category: string
  branch: string | null
  file_url: string
  uploaded_by: string | null
  uploaded_at: string
  expires_at: string | null
  access_roles: string[]
  
  // Joined fields
  profiles?: {
    full_name: string | null
    email: string
  }
}

export function useDocuments() {
  const { user } = useAuth()
  const supabase = createClient()
  
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [loading, setLoading] = useState(false)

  const fetchDocuments = useCallback(async () => {
    if (!user) return
    setLoading(true)
    
    try {
      const { data, error } = await supabase
        .from('documents')
        .select(`
          *,
          profiles (full_name, email)
        `)
        .order('expires_at', { ascending: true, nullsFirst: false })

      if (error) throw error
      setDocuments(data as any || [])
    } catch (err) {
      console.error("Error fetching documents:", err)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const uploadDocument = async (payload: Partial<DocumentRecord>) => {
    if (!user) throw new Error("Must be logged in to upload")

    const { data, error } = await supabase
      .from('documents')
      .insert([{
        ...payload,
        uploaded_by: user.user_id,
        access_roles: payload.access_roles || ['admin', 'manager']
      }])
      .select()
      .single()
      
    if (error) throw error
    await fetchDocuments() // Refresh to get joined profile data
    return data
  }

  const deleteDocument = async (id: string) => {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)

    if (error) throw error
    setDocuments(prev => prev.filter(d => d.id !== id))
  }

  return {
    documents,
    loading,
    fetchDocuments,
    uploadDocument,
    deleteDocument
  }
}
