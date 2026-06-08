"use client"

import { useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

export type ExpiryItem = {
  id: string
  title: string
  category: string
  branch: string | null
  expiry_date: string
  status: 'expired' | 'expiring' | 'valid'
  source: 'document' | 'training' | 'vehicle' | 'lease' | 'utility' | 'licence' | 'policy'
  owner?: string
}

export function useAggregatedExpiries() {
  const { user } = useAuth()
  const supabase = createClient()
  
  const [data, setData] = useState<ExpiryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchExpiries = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    
    try {
      const now = new Date()
      const in90Days = new Date()
      in90Days.setDate(now.getDate() + 90)

      // 1. Documents
      const { data: docs } = await supabase
        .from('documents')
        .select('*')
        .not('expiry_date', 'is', null)

      // 2. Training
      const { data: trainings } = await supabase
        .from('user_trainings')
        .select(`*, profiles!user_trainings_user_id_fkey(full_name, branch)`)
        .not('expiry_date', 'is', null)

      // 3. Vehicles
      const { data: vehicles } = await supabase.from('biz_vehicles').select('*')

      // 4. Leases
      const { data: leases } = await supabase.from('biz_lease_property').select('*').not('expiry_date', 'is', null)

      // 5. Utilities
      const { data: utilities } = await supabase.from('biz_utilities').select('*').not('contract_expiry', 'is', null)

      // 6. Licences
      const { data: licences } = await supabase.from('biz_licensing').select('*').not('expiry_date', 'is', null)

      // 7. Policies
      const { data: policies } = await supabase.from('compliance_policies').select('*').not('next_review_date', 'is', null)

      let allExpiries: ExpiryItem[] = []

      // Helper to calculate status
      const getStatus = (dateStr: string): 'expired' | 'expiring' | 'valid' => {
        const d = new Date(dateStr)
        if (d < now) return 'expired'
        if (d <= in90Days) return 'expiring'
        return 'valid'
      }

      // Map Documents
      if (docs) {
        allExpiries.push(...docs.map(d => ({
          id: d.id,
          title: d.title,
          category: d.category,
          branch: d.branch,
          expiry_date: d.expiry_date,
          status: getStatus(d.expiry_date),
          source: 'document' as const
        })))
      }

      // Map Training
      if (trainings) {
        allExpiries.push(...trainings.map(t => ({
          id: t.id,
          title: t.module_id,
          category: 'Training',
          branch: t.profiles?.branch || null,
          owner: t.profiles?.full_name,
          expiry_date: t.expiry_date,
          status: getStatus(t.expiry_date),
          source: 'training' as const
        })))
      }

      // Map Vehicles (has 3 expiry dates)
      if (vehicles) {
        vehicles.forEach(v => {
          if (v.mot_expiry) allExpiries.push({ id: v.id + '-mot', title: `${v.registration_plate} MOT`, category: 'Vehicle', branch: v.branch, expiry_date: v.mot_expiry, status: getStatus(v.mot_expiry), source: 'vehicle' })
          if (v.tax_expiry) allExpiries.push({ id: v.id + '-tax', title: `${v.registration_plate} Tax`, category: 'Vehicle', branch: v.branch, expiry_date: v.tax_expiry, status: getStatus(v.tax_expiry), source: 'vehicle' })
          if (v.insurance_expiry) allExpiries.push({ id: v.id + '-ins', title: `${v.registration_plate} Insurance`, category: 'Vehicle', branch: v.branch, expiry_date: v.insurance_expiry, status: getStatus(v.insurance_expiry), source: 'vehicle' })
        })
      }

      // Map Leases
      if (leases) {
        allExpiries.push(...leases.map(l => ({
          id: l.id, title: 'Property Lease', category: 'Lease', branch: l.branch, expiry_date: l.expiry_date, status: getStatus(l.expiry_date), source: 'lease' as const
        })))
      }

      // Map Utilities
      if (utilities) {
        allExpiries.push(...utilities.map(u => ({
          id: u.id, title: `${u.utility_type} (${u.provider_name})`, category: 'Utility', branch: u.branch, expiry_date: u.contract_expiry, status: getStatus(u.contract_expiry), source: 'utility' as const
        })))
      }

      // Map Licences
      if (licences) {
        allExpiries.push(...licences.map(l => ({
          id: l.id, title: l.licence_type, category: 'Licence', branch: l.branch, expiry_date: l.expiry_date, status: getStatus(l.expiry_date), source: 'licence' as const
        })))
      }

      // Map Policies
      if (policies) {
        allExpiries.push(...policies.map(p => ({
          id: p.id, title: p.policy_name, category: 'Policy Review', branch: null, expiry_date: p.next_review_date, status: getStatus(p.next_review_date), source: 'policy' as const
        })))
      }

      // Filter by branch if user is not admin
      if (user.role !== 'admin' && user.branch) {
        allExpiries = allExpiries.filter(e => e.branch === user.branch || e.branch === null)
      }

      // Sort by expiry date ascending (closest to expire first)
      allExpiries.sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime())

      setData(allExpiries)
    } catch (err: any) {
      console.error(`Error fetching aggregated expiries:`, err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  return {
    data,
    loading,
    error,
    fetchExpiries
  }
}
