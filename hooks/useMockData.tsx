"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import {
  DOCUMENTS, LOGS, STOCK_ORDERS, STAFF, HR_FORMS, TRAINING_COMPLETIONS,
  STORE_ITEMS, STORE_CHECKS_DEFAULT, HR_POLICIES, JOB_ROLES,
  type Document, type Log, type StockOrder, type Staff, type HRPolicy,
} from "@/lib/mock-data"
import { todayISO } from "@/lib/utils"

interface MockDataState {
  documents: Document[]
  logs: Log[]
  stockOrders: StockOrder[]
  staff: Staff[]
  hrForms: typeof HR_FORMS
  trainingCompletions: typeof TRAINING_COMPLETIONS
  storeChecks: typeof STORE_CHECKS_DEFAULT
  hrPolicies: HRPolicy[]
  jobRoles: typeof JOB_ROLES

  addDocument: (doc: Omit<Document, "id">) => void
  addLog: (log: Omit<Log, "id">) => void
  updateOrderStatus: (id: string, status: string) => void
  addOrder: (order: Omit<StockOrder, "id">) => void
  updateStoreCheck: (itemId: string, branchName: string, update: { status?: "Displayed" | "Missing" | "Needs Replacing"; photo?: string | null }) => void
  markTrainingComplete: (staffId: string, moduleId: string) => void
  acknowledgeTraining: (staffId: string, moduleId: string) => void
  updateHrFormStatus: (formId: string, status: string) => void
}

const MockDataContext = createContext<MockDataState | null>(null)

export function MockDataProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments]           = useState<Document[]>(DOCUMENTS as Document[])
  const [logs, setLogs]                     = useState<Log[]>(LOGS as Log[])
  const [stockOrders, setStockOrders]       = useState<StockOrder[]>(STOCK_ORDERS as StockOrder[])
  const [staff]                             = useState<Staff[]>(STAFF as Staff[])
  const [hrForms, setHrForms]               = useState(HR_FORMS)
  const [trainingCompletions, setTc]        = useState(TRAINING_COMPLETIONS)
  const [storeChecks, setStoreChecks]       = useState<typeof STORE_CHECKS_DEFAULT>({ ...STORE_CHECKS_DEFAULT })
  const [hrPolicies, setHrPolicies]         = useState<HRPolicy[]>(HR_POLICIES as HRPolicy[])
  const [jobRoles]                          = useState(JOB_ROLES)

  const addDocument = (doc: Omit<Document, "id">) => {
    setDocuments(prev => [...prev, { ...doc, id: `doc${Date.now()}` } as Document])
  }

  const addLog = (log: Omit<Log, "id">) => {
    setLogs(prev => [{ ...log, id: `log${Date.now()}` } as Log, ...prev])
  }

  const updateOrderStatus = (id: string, status: string) => {
    setStockOrders(prev => prev.map(o => o.id === id ? { ...o, status, last_ordered: todayISO() } : o))
  }

  const addOrder = (order: Omit<StockOrder, "id">) => {
    setStockOrders(prev => [...prev, { ...order, id: `ord${Date.now()}` } as StockOrder])
  }

  const updateStoreCheck = (itemId: string, _branchName: string, update: { status?: "Displayed" | "Missing" | "Needs Replacing"; photo?: string | null }) => {
    setStoreChecks(prev => {
      const existing = prev[itemId] ?? { status: "Missing" as const, last_checked: "", photo: null }
      return { ...prev, [itemId]: { ...existing, ...update, last_checked: todayISO() } }
    })
  }

  const markTrainingComplete = (staffId: string, moduleId: string) => {
    setTc(prev => {
      const exists = prev.find(tc => tc.staff_id === staffId && tc.module_id === moduleId)
      if (exists) {
        return prev.map(tc => tc.staff_id === staffId && tc.module_id === moduleId
          ? { ...tc, completed_at: new Date().toISOString() }
          : tc)
      }
      return [...prev, { id: `tc${Date.now()}`, staff_id: staffId, module_id: moduleId, completed_at: new Date().toISOString(), acknowledged: false }]
    })
  }

  const acknowledgeTraining = (staffId: string, moduleId: string) => {
    setTc(prev => prev.map(tc =>
      tc.staff_id === staffId && tc.module_id === moduleId ? { ...tc, acknowledged: true } : tc
    ))
  }

  const updateHrFormStatus = (formId: string, status: string) => {
    setHrForms(prev => prev.map(f => f.id === formId ? { ...f, status: status as any } : f))
  }

  return (
    <MockDataContext.Provider value={{
      documents, logs, stockOrders, staff, hrForms, trainingCompletions,
      storeChecks, hrPolicies, jobRoles,
      addDocument, addLog, updateOrderStatus, addOrder,
      updateStoreCheck, markTrainingComplete, acknowledgeTraining, updateHrFormStatus,
    }}>
      {children}
    </MockDataContext.Provider>
  )
}

export function useMockData(): MockDataState {
  const ctx = useContext(MockDataContext)
  if (!ctx) throw new Error("useMockData must be used within MockDataProvider")
  return ctx
}
