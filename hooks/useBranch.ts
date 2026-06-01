"use client"

import { useState } from "react"
import { BRANCHES, type Branch } from "@/lib/mock-data"
import { useAuth } from "./useAuth"

export function useBranch() {
  const { user } = useAuth()
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(BRANCHES[0])

  const branches = user?.role === "admin"
    ? BRANCHES
    : BRANCHES.filter(b => b.name === user?.branch)

  const currentBranch = user?.role === "admin"
    ? selectedBranch
    : (BRANCHES.find(b => b.name === user?.branch) ?? null)

  return { branches, selectedBranch: currentBranch, setSelectedBranch, loading: false }
}
