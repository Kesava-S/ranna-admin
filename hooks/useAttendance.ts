"use client"

import { useState, useCallback, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AttendanceRecord {
  id: string
  user_id: string
  branch: string
  clock_in: string
  clock_out: string | null
  notes: string | null
  created_at: string
  profiles?: {
    full_name: string | null
    email: string
    role: string
    branch: string | null
  }
}

export interface AbsenceRecord {
  id: string
  user_id: string
  start_date: string
  end_date: string
  reason: 'Sickness' | 'Holiday' | 'Unauthorised' | 'Maternity/Paternity' | 'Other'
  status: 'Pending' | 'Approved' | 'Rejected'
  notes: string | null
  created_at: string
  profiles?: {
    full_name: string | null
    email: string
    role: string
    branch: string | null
  }
}

export interface BradfordScore {
  userId: string
  fullName: string
  email: string
  branch: string
  spells: number
  totalDays: number
  score: number
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
}

// ─── Mock Data Fallbacks ──────────────────────────────────────────────────────

const MOCK_ATTENDANCE: AttendanceRecord[] = [
  {
    id: "att-1",
    user_id: "mock-staff-1",
    branch: "Ranna 2 (Dalston)",
    clock_in: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(), // 2.5 hours ago
    clock_out: null,
    notes: "On time, FOH duties",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", role: "staff", branch: "Ranna 2 (Dalston)" }
  },
  {
    id: "att-2",
    user_id: "mock-manager-1",
    branch: "Ranna 2 (Dalston)",
    clock_in: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    clock_out: null,
    notes: "Manager shift setup",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Maya Manager", email: "manager@ranna.co.uk", role: "manager", branch: "Ranna 2 (Dalston)" }
  },
  {
    id: "att-3",
    user_id: "mock-staff-2",
    branch: "Ranna 1 (BOW)",
    clock_in: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(), // 1.5 hours ago
    clock_out: null,
    notes: "Cross-store cover",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Jamie Davis", email: "jamie@ranna.co.uk", role: "staff", branch: "Ranna 1 (BOW)" }
  },
  // Past shifts for timesheets
  {
    id: "att-4",
    user_id: "mock-staff-1",
    branch: "Ranna 2 (Dalston)",
    clock_in: new Date(Date.now() - 24 * 60 * 60 * 1000 - 8 * 60 * 60 * 1000).toISOString(), // Yesterday, 8h shift
    clock_out: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    notes: "Completed shift",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", role: "staff", branch: "Ranna 2 (Dalston)" }
  },
  {
    id: "att-5",
    user_id: "mock-staff-2",
    branch: "Ranna 1 (BOW)",
    clock_in: new Date(Date.now() - 48 * 60 * 60 * 1000 - 6 * 60 * 60 * 1000).toISOString(),
    clock_out: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    notes: "Completed cover",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Jamie Davis", email: "jamie@ranna.co.uk", role: "staff", branch: "Ranna 1 (BOW)" }
  },
  {
    id: "att-6",
    user_id: "mock-staff-3",
    branch: "Ranna 5 (Southwoodford)",
    clock_in: new Date(Date.now() - 72 * 60 * 60 * 1000 - 9 * 60 * 60 * 1000).toISOString(),
    clock_out: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    notes: "Kitchen shift",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Priya Patel", email: "priya@ranna.co.uk", role: "staff", branch: "Ranna 5 (Southwoodford)" }
  }
]

const MOCK_ABSENCES: AbsenceRecord[] = [
  // Sam Staff (3 sickness/unauthorised spells, total 5 days = Bradford 45)
  {
    id: "abs-1",
    user_id: "mock-staff-1",
    start_date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days
    reason: "Sickness",
    status: "Approved",
    notes: "Stomach bug, doctor note provided",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", role: "staff", branch: "Ranna 2 (Dalston)" }
  },
  {
    id: "abs-2",
    user_id: "mock-staff-1",
    start_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 day
    reason: "Sickness",
    status: "Approved",
    notes: "Migraine",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", role: "staff", branch: "Ranna 2 (Dalston)" }
  },
  {
    id: "abs-3",
    user_id: "mock-staff-1",
    start_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 day
    reason: "Unauthorised",
    status: "Approved",
    notes: "Missed alarm, no show",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", role: "staff", branch: "Ranna 2 (Dalston)" }
  },
  {
    id: "abs-4",
    user_id: "mock-staff-1",
    start_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 8 days holiday
    reason: "Holiday",
    status: "Pending",
    notes: "Summer holiday request",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Sam Staff", email: "staff@ranna.co.uk", role: "staff", branch: "Ranna 2 (Dalston)" }
  },
  // Ahmed Ali (5 spells of 1 day = Bradford 125)
  ...[12, 16, 20, 24, 28].map((daysAgo, idx) => ({
    id: `abs-ahmed-${idx}`,
    user_id: "mock-staff-5",
    start_date: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: "Sickness" as const,
    status: "Approved" as const,
    notes: "Feeling unwell",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Ahmed Ali", email: "ahmed@ranna.co.uk", role: "staff", branch: "Ranna 3 (Old Kent)" }
  })),
  // Karim Diallo (2 spells, total 6 days = Bradford 24)
  {
    id: "abs-5",
    user_id: "mock-staff-6",
    start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 4 days
    reason: "Sickness",
    status: "Approved",
    notes: "Sprained ankle",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Karim Diallo", email: "karim@ranna.co.uk", role: "staff", branch: "Ranna 4 (Walthamstow)" }
  },
  {
    id: "abs-6",
    user_id: "mock-staff-6",
    start_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days
    reason: "Sickness",
    status: "Approved",
    notes: "Food poisoning",
    created_at: new Date().toISOString(),
    profiles: { full_name: "Karim Diallo", email: "karim@ranna.co.uk", role: "staff", branch: "Ranna 4 (Walthamstow)" }
  }
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDaysBetween(start: string, end: string): number {
  const s = new Date(start)
  const e = new Date(end)
  const diffTime = Math.abs(e.getTime() - s.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
}

function calculateBradfordScores(absences: AbsenceRecord[]): BradfordScore[] {
  // Group by user
  const userGroups: Record<string, { fullName: string; email: string; branch: string; spells: AbsenceRecord[] }> = {}
  
  absences.forEach(abs => {
    // Bradford factor only counts sickness and unauthorised absences (unplanned)
    if (abs.reason !== 'Sickness' && abs.reason !== 'Unauthorised') return
    if (abs.status !== 'Approved') return // Only count approved/closed absence spells

    const uid = abs.user_id
    if (!userGroups[uid]) {
      userGroups[uid] = {
        fullName: abs.profiles?.full_name || "Unknown",
        email: abs.profiles?.email || "",
        branch: abs.profiles?.branch || "All Branches",
        spells: []
      }
    }
    userGroups[uid].spells.push(abs)
  })

  return Object.entries(userGroups).map(([userId, info]) => {
    const spellsCount = info.spells.length
    const totalDays = info.spells.reduce((sum, abs) => sum + getDaysBetween(abs.start_date, abs.end_date), 0)
    const score = spellsCount * spellsCount * totalDays
    
    let riskLevel: BradfordScore['riskLevel'] = 'Low'
    if (score >= 500) riskLevel = 'Critical'
    else if (score >= 125) riskLevel = 'High'
    else if (score >= 50) riskLevel = 'Medium'

    return {
      userId,
      fullName: info.fullName,
      email: info.email,
      branch: info.branch,
      spells: spellsCount,
      totalDays,
      score,
      riskLevel
    }
  }).sort((a, b) => b.score - a.score)
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useLiveAttendance() {
  const { user } = useAuth()
  const supabase = createClient()
  const [data, setData] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLive = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data: result, error: err } = await supabase
        .from('attendance_logs')
        .select(`
          *,
          profiles:user_id (full_name, email, role, branch)
        `)
        .is('clock_out', null)
        .order('clock_in', { ascending: false })

      if (err) {
        if (err.code === 'PGRST811' || err.message?.includes('does not exist')) {
          // Fallback to mock data
          const filteredMock = MOCK_ATTENDANCE.filter(att => att.clock_out === null)
          setData(filteredMock)
          setIsSyncing(false)
        } else {
          throw err
        }
      } else {
        setData(result as any || [])
        setIsSyncing(true)
      }
    } catch (err: any) {
      console.error("Error fetching live attendance:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const clockOutStaff = async (logId: string) => {
    setError(null)
    try {
      if (isSyncing) {
        const { error: err } = await supabase
          .from('attendance_logs')
          .update({ clock_out: new Date().toISOString() })
          .eq('id', logId)
        if (err) throw err
      }
      
      // Local state update
      setData(prev => prev.filter(att => att.id !== logId))
    } catch (err: any) {
      console.error("Failed to clock out staff:", err)
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchLive()
  }, [fetchLive])

  return { liveAttendance: data, loading, error, isSyncing, refresh: fetchLive, clockOutStaff }
}

export function useTimesheets() {
  const { user } = useAuth()
  const supabase = createClient()
  const [data, setData] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTimesheets = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data: result, error: err } = await supabase
        .from('attendance_logs')
        .select(`
          *,
          profiles:user_id (full_name, email, role, branch)
        `)
        .order('clock_in', { ascending: false })

      if (err) {
        if (err.code === 'PGRST811' || err.message?.includes('does not exist')) {
          setData(MOCK_ATTENDANCE)
          setIsSyncing(false)
        } else {
          throw err
        }
      } else {
        setData(result as any || [])
        setIsSyncing(true)
      }
    } catch (err: any) {
      console.error("Error fetching timesheets:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const saveTimesheetEntry = async (entry: Partial<AttendanceRecord> & { email?: string; full_name?: string }) => {
    setError(null)
    try {
      if (isSyncing) {
        if (entry.id) {
          const { error: err } = await supabase
            .from('attendance_logs')
            .update({
              clock_in: entry.clock_in,
              clock_out: entry.clock_out,
              notes: entry.notes,
              branch: entry.branch
            })
            .eq('id', entry.id)
          if (err) throw err
        } else {
          // Fetch user_id for the email
          const { data: prof, error: pErr } = await supabase
            .from('profiles')
            .select('user_id')
            .eq('email', entry.email)
            .single()
          
          if (pErr) throw new Error("Could not find staff with email " + entry.email)

          const { error: err } = await supabase
            .from('attendance_logs')
            .insert([{
              user_id: prof.user_id,
              branch: entry.branch,
              clock_in: entry.clock_in,
              clock_out: entry.clock_out,
              notes: entry.notes
            }])
          if (err) throw err
        }
        await fetchTimesheets()
      } else {
        // Mock Update
        if (entry.id) {
          setData(prev => prev.map(item => item.id === entry.id ? { ...item, ...entry } as AttendanceRecord : item))
        } else {
          const newEntry: AttendanceRecord = {
            id: `mock-att-${Date.now()}`,
            user_id: `mock-user-${Date.now()}`,
            branch: entry.branch || "Ranna 2 (Dalston)",
            clock_in: entry.clock_in || new Date().toISOString(),
            clock_out: entry.clock_out || null,
            notes: entry.notes || "",
            created_at: new Date().toISOString(),
            profiles: {
              full_name: entry.full_name || "New Staff",
              email: entry.email || "staff@ranna.co.uk",
              role: "staff",
              branch: entry.branch || "Ranna 2 (Dalston)"
            }
          }
          setData(prev => [newEntry, ...prev])
        }
      }
    } catch (err: any) {
      console.error("Error saving timesheet entry:", err)
      setError(err.message)
      throw err
    }
  }

  const deleteTimesheetEntry = async (id: string) => {
    setError(null)
    try {
      if (isSyncing) {
        const { error: err } = await supabase
          .from('attendance_logs')
          .delete()
          .eq('id', id)
        if (err) throw err
      }
      setData(prev => prev.filter(item => item.id !== id))
    } catch (err: any) {
      console.error("Error deleting timesheet:", err)
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchTimesheets()
  }, [fetchTimesheets])

  return { timesheets: data, loading, error, isSyncing, refresh: fetchTimesheets, saveTimesheetEntry, deleteTimesheetEntry }
}

export function useAbsences() {
  const { user } = useAuth()
  const supabase = createClient()
  const [data, setData] = useState<AbsenceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAbsences = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data: result, error: err } = await supabase
        .from('absence_logs')
        .select(`
          *,
          profiles:user_id (full_name, email, role, branch)
        `)
        .order('start_date', { ascending: false })

      if (err) {
        if (err.code === 'PGRST811' || err.message?.includes('does not exist')) {
          setData(MOCK_ABSENCES)
          setIsSyncing(false)
        } else {
          throw err
        }
      } else {
        setData(result as any || [])
        setIsSyncing(true)
      }
    } catch (err: any) {
      console.error("Error fetching absences:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const submitAbsence = async (payload: Omit<AbsenceRecord, "id" | "created_at"> & { email?: string; full_name?: string }) => {
    setError(null)
    try {
      if (isSyncing) {
        // Fetch user_id for the email
        const { data: prof, error: pErrProf } = await supabase
          .from('profiles')
          .select('user_id')
          .eq('email', payload.email)
          .single()
        
        if (pErrProf) throw new Error("Could not find staff with email " + payload.email)

        const { error: err } = await supabase
          .from('absence_logs')
          .insert([{
            user_id: prof.user_id,
            start_date: payload.start_date,
            end_date: payload.end_date,
            reason: payload.reason,
            status: payload.status,
            notes: payload.notes
          }])
        if (err) throw err
        await fetchAbsences()
      } else {
        const newAbs: AbsenceRecord = {
          id: `mock-abs-${Date.now()}`,
          user_id: `mock-user-${Date.now()}`,
          start_date: payload.start_date,
          end_date: payload.end_date,
          reason: payload.reason,
          status: payload.status,
          notes: payload.notes,
          created_at: new Date().toISOString(),
          profiles: {
            full_name: payload.full_name || "New Staff",
            email: payload.email || "staff@ranna.co.uk",
            role: "staff",
            branch: user?.branch || "Ranna 2 (Dalston)"
          }
        }
        setData(prev => [newAbs, ...prev])
      }
    } catch (err: any) {
      console.error("Error submitting absence:", err)
      setError(err.message)
      throw err
    }
  }

  const updateAbsenceStatus = async (id: string, status: AbsenceRecord['status']) => {
    setError(null)
    try {
      if (isSyncing) {
        const { error: err } = await supabase
          .from('absence_logs')
          .update({ status })
          .eq('id', id)
        if (err) throw err
      }
      setData(prev => prev.map(item => item.id === id ? { ...item, status } : item))
    } catch (err: any) {
      console.error("Error updating absence status:", err)
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchAbsences()
  }, [fetchAbsences])

  const bradfordScores = calculateBradfordScores(data)

  return { absences: data, bradfordScores, loading, error, isSyncing, refresh: fetchAbsences, submitAbsence, updateAbsenceStatus }
}
