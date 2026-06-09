"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import { FinanceEodRecord } from "./useFinanceEod"

export interface PlatformPayoutRecord {
  id: string
  week_reference: string
  platform: string
  amount: number
  settlement_date: string
  notes?: string
  created_at: string
  settlement_start_date?: string
  settlement_end_date?: string
}

export interface FinancialRecordMetadata {
  id: string
  record_date: string
  document_type: string
  branch?: string
  amount: number
  file_name: string
  file_size?: string
  notes?: string
  created_at: string
}

export function useFinanceDashboard(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true
  const [eodReports, setEodReports] = useState<FinanceEodRecord[]>([])
  const [payouts, setPayouts] = useState<PlatformPayoutRecord[]>([])
  const [financialRecords, setFinancialRecords] = useState<FinancialRecordMetadata[]>([])
  
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  const fetchAllData = useCallback(async () => {
    setLoading(true)
    try {
      // 1. Fetch EOD reports
      const { data: eodData, error: eodErr } = await supabase
        .from('finance_eod_reports')
        .select('*')
        .order('report_date', { ascending: false })

      if (eodErr) throw eodErr
      setEodReports(eodData || [])

      // 2. Fetch Platform Payouts
      const { data: payoutData, error: payoutErr } = await supabase
        .from('platform_payouts')
        .select('*')
        .order('settlement_date', { ascending: false })

      if (!payoutErr) {
        setPayouts(payoutData || [])
      }

      // 3. Fetch Financial Records Metadata
      const { data: recordsData, error: recordsErr } = await supabase
        .from('financial_records')
        .select('*')
        .order('record_date', { ascending: false })

      if (!recordsErr) {
        setFinancialRecords(recordsData || [])
      }

    } catch (err) {
      console.error("Error fetching finance dashboard data:", err)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    if (enabled) {
      fetchAllData()
    } else {
      setLoading(false)
    }
  }, [fetchAllData, enabled])

  const addPayout = async (payload: Partial<PlatformPayoutRecord>) => {
    try {
      const { data: newRecord, error } = await supabase
        .from('platform_payouts')
        .insert([payload])
        .select()
        .single()

      if (error) throw error
      setPayouts(prev => [newRecord, ...prev])
      return newRecord
    } catch (err) {
      console.error("Error adding platform payout:", err)
      throw err
    }
  }

  const deletePayout = async (id: string) => {
    try {
      const { error } = await supabase
        .from('platform_payouts')
        .delete()
        .eq('id', id)

      if (error) throw error
      setPayouts(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      console.error("Error deleting payout:", err)
      throw err
    }
  }

  const addFinancialRecord = async (payload: Partial<FinancialRecordMetadata>) => {
    try {
      const { data: newRecord, error } = await supabase
        .from('financial_records')
        .insert([payload])
        .select()
        .single()

      if (error) throw error
      setFinancialRecords(prev => [newRecord, ...prev])
      return newRecord
    } catch (err) {
      console.error("Error adding financial record:", err)
      throw err
    }
  }

  const deleteFinancialRecord = async (id: string) => {
    try {
      const { error } = await supabase
        .from('financial_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      setFinancialRecords(prev => prev.filter(r => r.id !== id))
    } catch (err) {
      console.error("Error deleting financial record:", err)
      throw err
    }
  }

  return {
    eodReports,
    payouts,
    financialRecords,
    loading,
    refreshData: fetchAllData,
    addPayout,
    deletePayout,
    addFinancialRecord,
    deleteFinancialRecord
  }
}
