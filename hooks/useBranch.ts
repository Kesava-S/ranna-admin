"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_BRANCHES } from "@/lib/mock-data"
import type { Branch } from "@/types/database"
import { useAuth } from "./useAuth"

export function useBranch() {
  const { user } = useAuth()
  const [branches, setBranches] = useState<Branch[]>(USE_MOCK ? MOCK_BRANCHES : [])
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(USE_MOCK ? MOCK_BRANCHES[0] : null)
  const [loading, setLoading] = useState(false)
  const supabase = USE_MOCK ? null : createClient()

  useEffect(() => {
    if (USE_MOCK || !user) return

    const fetchBranches = async () => {
      setLoading(true)
      const { data } = await supabase!.from("branches").select("*").order("name")
      if (data) {
        setBranches(data)
        if (user.role === "admin") setSelectedBranch(data[0] || null)
        else setSelectedBranch(data.find((b) => b.id === user.branch_id) || null)
      }
      setLoading(false)
    }
    fetchBranches()
  }, [user])

  return { branches, selectedBranch, setSelectedBranch, loading }
}
