"use client"

import { useState, useCallback, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"

export interface FinanceEodRecord {
  id: string
  branch: string
  report_date: string
  order_reference?: string
  
  ranna_cash: number
  ranna_card: number
  online_card: number
  online_cash: number
  just_eat_card: number
  just_eat_cash: number
  uber: number
  uber_ranna_deli: number
  deliveroo: number
  
  expense_amount: number
  expense_reason?: string
  other_loss: number
  
  total_sale: number
  total_cash_in_bag: number
  total_cash_in_till: number
  
  other_info?: string
  submitted_by?: string
  status?: string
  variance?: number
  created_at: string

  // New Fields
  tip_card?: number
  tip_cash?: number
  just_eat_delivery?: number
  uber_delivery?: number
  total_ranna_store_orders?: number
  total_ranna_online_orders?: number
  total_je_orders?: number
  total_uber_orders?: number
  total_deliveroo_orders?: number
  other_cash_in_bag?: number
  other_cash_reason?: string
  discount?: number
  loyalty_discount?: number
  collection_discount?: number
  pointers_discount?: number
  voucher_discount?: number
  charity?: number
  staff_discount?: number
  total_refund?: number
  total_refund_count?: number
  refund_reason?: string
  card_expense?: number
  cash_tip_expense?: number
  expense_sheet_completed?: boolean
  any_other_loss?: number
  loss_reason?: string
  ranna_week?: string
  finance_week?: string
}

export function useFinanceEod() {
  const [data, setData] = useState<FinanceEodRecord[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = useMemo(() => createClient(), [])

  const fetchData = useCallback(async (branchName?: string) => {
    setLoading(true)
    try {
      let query = supabase
        .from('finance_eod_reports')
        .select('*')
        .order('report_date', { ascending: false })

      if (branchName) {
        query = query.eq('branch', branchName)
      }

      const { data: result, error } = await query

      if (error) throw error
      setData(result || [])
    } catch (err) {
      console.error("Error fetching EOD reports:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  const submitReport = async (payload: Partial<FinanceEodRecord>) => {
    try {
      const { data: newRecord, error } = await supabase
        .from('finance_eod_reports')
        .insert([payload])
        .select()
        .single()
        
      if (error) throw error
      
      setData(prev => [newRecord, ...prev])
      return newRecord
    } catch (err) {
      console.error("Error submitting EOD report:", err)
      throw err
    }
  }

  const deleteReport = async (id: string) => {
    try {
      const res = await fetch(`/api/finance/eod?id=${id}`, {
        method: "DELETE",
      })

      const result = await res.json()
      if (!res.ok) {
        throw new Error(result.error || "Failed to delete report")
      }

      setData(prev => prev.filter(r => r.id !== id))
    } catch (err) {
      console.error("Error deleting report:", err)
      throw err
    }
  }

  const updateReportStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/finance/eod", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      })

      const result = await res.json()
      if (!res.ok) {
        throw new Error(result.error || "Failed to update report status")
      }

      const updatedRecord = result.data
      setData(prev => prev.map(r => r.id === id ? updatedRecord : r))
      return updatedRecord
    } catch (err) {
      console.error("Error updating report status:", err)
      throw err
    }
  }

  return {
    data,
    loading,
    fetchData,
    submitReport,
    deleteReport,
    updateReportStatus
  }
}
