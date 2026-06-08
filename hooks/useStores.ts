import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export type Store = {
  id: string
  name: string
  status: "Active" | "Inactive" | "Deactivated"
  location: string | null
  created_at: string
  updated_at: string
}

export type Profile = {
  id: string
  user_id: string
  full_name: string | null
  email: string
  role: "admin" | "manager" | "staff"
  branch: string | null
  is_active: boolean
}

export function useStores() {
  const [stores, setStores] = useState<Store[]>([])
  const [managers, setManagers] = useState<Record<string, Profile[]>>({})
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchStores = async () => {
    setLoading(true)
    
    // Fetch stores
    const { data: storesData, error: storesError } = await supabase
      .from("stores")
      .select("*")
      .order("name")

    if (storesError) {
      console.error("Error fetching stores:", storesError)
    } else {
      setStores(storesData || [])
    }

    // Fetch managers
    const { data: profilesData, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "manager")
      
    if (profilesError) {
      console.error("Error fetching managers:", profilesError)
    } else {
      const grouped: Record<string, Profile[]> = {}
      if (profilesData) {
        profilesData.forEach((p: Profile) => {
          if (p.branch) {
            if (!grouped[p.branch]) grouped[p.branch] = []
            grouped[p.branch].push(p)
          }
        })
      }
      setManagers(grouped)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchStores()
  }, [])

  return { stores, managers, loading, refetch: fetchStores }
}
