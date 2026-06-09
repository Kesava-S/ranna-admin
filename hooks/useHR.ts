"use client"

import { useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StaffRecord {
  id: string
  user_id: string
  full_name: string | null
  email: string
  role: string
  branch: string | null
  is_active: boolean
  phone: string | null
  address: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  ni_number: string | null
  contract_type: string | null
  start_date: string | null
  date_of_birth: string | null
  nationality: string | null
  right_to_work_status: string | null
  notes: string | null
  created_at: string
}

export interface RecruitmentRecord {
  id: string
  job_title: string
  document_type: string
  file_url: string | null
  file_key: string | null
  status: string
  notes: string | null
  branch: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface OnboardingStep {
  id: string
  user_id: string
  step_name: string
  step_category: string
  is_completed: boolean
  completed_at: string | null
  completed_by: string | null
  notes: string | null
  created_at: string
}

export interface DisciplinaryCase {
  id: string
  user_id: string
  case_type: string
  subject: string
  description: string | null
  status: string
  severity: string
  outcome: string | null
  opened_by: string | null
  assigned_to: string | null
  opened_at: string
  resolved_at: string | null
  created_at: string
  updated_at: string
  // Joined
  profiles?: { full_name: string | null; email: string; branch: string | null; role: string }
  opened_by_profile?: { full_name: string | null }
  assigned_to_profile?: { full_name: string | null }
}

export interface CertifiedTrainingRecord {
  id: string
  user_id: string
  module_id: string
  completed_at: string | null
  expires_at: string | null
  status: string
  certificate_url: string | null
  profiles?: { full_name: string | null; email: string; branch: string | null; role: string }
  training_modules?: { title: string; validity_months: number | null; is_certified: boolean }
}

export const RECRUITMENT_DOC_TYPES = [
  'Job Advertisement',
  'Job Description',
  'Interview Questions',
  'Offer Letter',
  'Job Application Form',
] as const

export const CASE_TYPES = ['Disciplinary', 'Grievance', 'Investigation', 'Performance', 'Other'] as const
export const CASE_STATUSES = ['Open', 'Under Investigation', 'Hearing Scheduled', 'Warning Issued', 'Resolved', 'Dismissed', 'Appeal'] as const
export const SEVERITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'] as const

export const DEFAULT_ONBOARDING_STEPS = [
  { step_name: "Personal Information Form completed", step_category: "Documentation" },
  { step_name: "Right to Work verified", step_category: "Documentation" },
  { step_name: "DBS Check submitted", step_category: "Documentation" },
  { step_name: "Contract signed", step_category: "Documentation" },
  { step_name: "Emergency contact provided", step_category: "Documentation" },
  { step_name: "Bank details provided", step_category: "Documentation" },
  { step_name: "Uniform issued", step_category: "Setup" },
  { step_name: "Induction Day 1 completed", step_category: "Induction" },
  { step_name: "Induction Week 1 completed", step_category: "Induction" },
  { step_name: "Food Safety Level 2 assigned", step_category: "Training" },
  { step_name: "Fire Safety training assigned", step_category: "Training" },
  { step_name: "System access set up", step_category: "Setup" },
]

// ─── Staff Records Hook ───────────────────────────────────────────────────────

export function useStaffRecords() {
  const { user } = useAuth()
  const supabase = createClient()

  const [staff, setStaff] = useState<StaffRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStaff = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('profiles')
        .select('*')
        .order('full_name', { ascending: true })

      // Non-admins only see their branch
      if (user.role !== 'admin') {
        query = query.eq('branch', user.branch)
      }

      const { data, error: err } = await query
      if (err) throw err
      setStaff(data as StaffRecord[] || [])
    } catch (err: any) {
      console.error("Error fetching staff:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const updateStaffProfile = async (userId: string, updates: Partial<StaffRecord>) => {
    if (!user) throw new Error("Must be logged in")

    const { error: err } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', userId)

    if (err) throw err
    setStaff(prev => prev.map(s => s.user_id === userId ? { ...s, ...updates } : s))
  }

  return { staff, loading, error, fetchStaff, updateStaffProfile }
}

// ─── Recruitment Hook ─────────────────────────────────────────────────────────

export function useRecruitment() {
  const { user } = useAuth()
  const supabase = createClient()

  const [records, setRecords] = useState<RecruitmentRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecords = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    try {
      const { data, error: err } = await supabase
        .from('hr_recruitment')
        .select('*')
        .order('created_at', { ascending: false })

      if (err) throw err
      setRecords(data as RecruitmentRecord[] || [])
    } catch (err: any) {
      console.error("Error fetching recruitment:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const addRecord = async (payload: Partial<RecruitmentRecord>) => {
    if (!user) throw new Error("Must be logged in")

    const { data, error: err } = await supabase
      .from('hr_recruitment')
      .insert([{ ...payload, created_by: user.user_id }])
      .select()
      .single()

    if (err) throw err
    setRecords(prev => [data as RecruitmentRecord, ...prev])
    return data
  }

  const updateRecord = async (id: string, payload: Partial<RecruitmentRecord>) => {
    const { data, error: err } = await supabase
      .from('hr_recruitment')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (err) throw err
    setRecords(prev => prev.map(r => r.id === id ? data as RecruitmentRecord : r))
    return data
  }

  const deleteRecord = async (id: string) => {
    // Clean up R2 file if exists
    const record = records.find(r => r.id === id)
    if (record?.file_key) {
      try {
        await fetch('/api/documents/delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: record.file_key })
        })
      } catch (e) {
        console.error("Failed to delete R2 file:", e)
      }
    }

    const { error: err } = await supabase
      .from('hr_recruitment')
      .delete()
      .eq('id', id)

    if (err) throw err
    setRecords(prev => prev.filter(r => r.id !== id))
  }

  return { records, loading, error, fetchRecords, addRecord, updateRecord, deleteRecord }
}

// ─── Onboarding Hook ──────────────────────────────────────────────────────────

export function useOnboarding() {
  const { user } = useAuth()
  const supabase = createClient()

  const [steps, setSteps] = useState<OnboardingStep[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSteps = useCallback(async (userId?: string) => {
    if (!user) return
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('hr_onboarding_steps')
        .select('*')
        .order('created_at', { ascending: true })

      if (userId) {
        query = query.eq('user_id', userId)
      }

      const { data, error: err } = await query
      if (err) throw err
      setSteps(data as OnboardingStep[] || [])
    } catch (err: any) {
      console.error("Error fetching onboarding steps:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const initializeSteps = async (userId: string) => {
    if (!user) throw new Error("Must be logged in")

    const payloads = DEFAULT_ONBOARDING_STEPS.map(step => ({
      user_id: userId,
      step_name: step.step_name,
      step_category: step.step_category,
      is_completed: false,
    }))

    const { data, error: err } = await supabase
      .from('hr_onboarding_steps')
      .insert(payloads)
      .select()

    if (err) throw err
    setSteps(prev => [...prev, ...(data as OnboardingStep[])])
    return data
  }

  const toggleStep = async (stepId: string, completed: boolean) => {
    if (!user) throw new Error("Must be logged in")

    const updates: Partial<OnboardingStep> = {
      is_completed: completed,
      completed_at: completed ? new Date().toISOString() : null,
      completed_by: completed ? user.user_id : null,
    }

    const { error: err } = await supabase
      .from('hr_onboarding_steps')
      .update(updates)
      .eq('id', stepId)

    if (err) throw err
    setSteps(prev => prev.map(s => s.id === stepId ? { ...s, ...updates } : s))
  }

  const addStep = async (userId: string, stepName: string, stepCategory: string) => {
    if (!user) throw new Error("Must be logged in")

    const { data, error: err } = await supabase
      .from('hr_onboarding_steps')
      .insert([{ user_id: userId, step_name: stepName, step_category: stepCategory }])
      .select()
      .single()

    if (err) throw err
    setSteps(prev => [...prev, data as OnboardingStep])
    return data
  }

  const deleteStep = async (stepId: string) => {
    const { error: err } = await supabase
      .from('hr_onboarding_steps')
      .delete()
      .eq('id', stepId)

    if (err) throw err
    setSteps(prev => prev.filter(s => s.id !== stepId))
  }

  return { steps, loading, error, fetchSteps, initializeSteps, toggleStep, addStep, deleteStep }
}

// ─── Disciplinary Cases Hook ──────────────────────────────────────────────────

export function useDisciplinaryCases() {
  const { user } = useAuth()
  const supabase = createClient()

  const [cases, setCases] = useState<DisciplinaryCase[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCases = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    try {
      const { data, error: err } = await supabase
        .from('hr_disciplinary_cases')
        .select(`
          *,
          profiles!hr_disciplinary_cases_user_id_fkey (full_name, email, branch, role)
        `)
        .order('opened_at', { ascending: false })

      if (err) throw err
      setCases(data as any || [])
    } catch (err: any) {
      console.error("Error fetching disciplinary cases:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const createCase = async (payload: Partial<DisciplinaryCase>) => {
    if (!user) throw new Error("Must be logged in")

    const { data, error: err } = await supabase
      .from('hr_disciplinary_cases')
      .insert([{ ...payload, opened_by: user.user_id }])
      .select(`
        *,
        profiles!hr_disciplinary_cases_user_id_fkey (full_name, email, branch, role)
      `)
      .single()

    if (err) throw err
    setCases(prev => [data as any, ...prev])
    return data
  }

  const updateCase = async (id: string, payload: Partial<DisciplinaryCase>) => {
    const updates = {
      ...payload,
      updated_at: new Date().toISOString(),
      ...(payload.status === 'Resolved' || payload.status === 'Dismissed'
        ? { resolved_at: new Date().toISOString() }
        : {}),
    }

    const { data, error: err } = await supabase
      .from('hr_disciplinary_cases')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        profiles!hr_disciplinary_cases_user_id_fkey (full_name, email, branch, role)
      `)
      .single()

    if (err) throw err
    setCases(prev => prev.map(c => c.id === id ? data as any : c))
    return data
  }

  const deleteCase = async (id: string) => {
    const { error: err } = await supabase
      .from('hr_disciplinary_cases')
      .delete()
      .eq('id', id)

    if (err) throw err
    setCases(prev => prev.filter(c => c.id !== id))
  }

  return { cases, loading, error, fetchCases, createCase, updateCase, deleteCase }
}

// ─── Certified Training Hook ──────────────────────────────────────────────────

export function useCertifiedTraining() {
  const { user } = useAuth()
  const supabase = createClient()

  const [records, setRecords] = useState<CertifiedTrainingRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecords = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    try {
      const { data, error: err } = await supabase
        .from('user_trainings')
        .select(`
          *,
          profiles!user_trainings_user_id_fkey (full_name, email, branch, role),
          training_modules (title, validity_months, is_certified)
        `)
        .order('expires_at', { ascending: true, nullsFirst: false })

      if (err) throw err
      // Filter to only certified modules on the client side
      const certified = (data || []).filter(
        (r: any) => r.training_modules?.is_certified === true
      )
      setRecords(certified as CertifiedTrainingRecord[])
    } catch (err: any) {
      console.error("Error fetching certified training:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  return { records, loading, error, fetchRecords }
}
