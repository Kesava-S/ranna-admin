"use client"

import { useState, useCallback, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/hooks/useAuth"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StockOrder {
  id: string
  branch: string
  supplier: string
  items: string
  frequency: 'Weekly' | 'Fortnightly' | 'Quarterly' | 'Annual'
  send_via: 'email' | 'whatsapp'
  contact: string
  last_ordered: string | null
  next_due: string | null
  status: 'Pending' | 'Sent' | 'Completed' | 'Cancelled'
  created_at: string
  updated_at: string
}

// Helper to compute next due date based on frequency
export function getNextDueDate(frequency: string, baseDate = new Date()): string {
  const next = new Date(baseDate)
  if (frequency === 'Weekly') next.setDate(next.getDate() + 7)
  else if (frequency === 'Fortnightly') next.setDate(next.getDate() + 14)
  else if (frequency === 'Quarterly') next.setMonth(next.getMonth() + 3)
  else if (frequency === 'Annual') next.setFullYear(next.getFullYear() + 1)
  else next.setDate(next.getDate() + 7)
  return next.toISOString().split('T')[0]
}

// ─── Mock Data Fallback ───────────────────────────────────────────────────────

const getMockDate = (daysOffset: number): string => {
  const d = new Date()
  d.setDate(d.getDate() + daysOffset)
  return d.toISOString().split('T')[0]
}

const MOCK_STOCK_ORDERS: StockOrder[] = [
  {
    id: "ord-1",
    branch: "Ranna 2 (Dalston)",
    supplier: "London Fresh Supplies",
    items: "Salad, Tomatoes, Onions, Peppers",
    frequency: "Weekly",
    send_via: "whatsapp",
    contact: "+447700900001",
    last_ordered: null,
    next_due: getMockDate(2),
    status: "Pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-2",
    branch: "Ranna 2 (Dalston)",
    supplier: "Metro Wholesale Meats",
    items: "Chicken, Lamb, Beef mince",
    frequency: "Weekly",
    send_via: "email",
    contact: "sales@metro.co.uk",
    last_ordered: getMockDate(-7),
    next_due: getMockDate(1),
    status: "Sent",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-3",
    branch: "Ranna 1 (BOW)",
    supplier: "Brixton Beverages Ltd",
    items: "Still water, Sparkling, Juices",
    frequency: "Fortnightly",
    send_via: "email",
    contact: "orders@brixton.co.uk",
    last_ordered: null,
    next_due: getMockDate(5),
    status: "Pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-4",
    branch: "Ranna 5 (Southwoodford)",
    supplier: "CleanPro Supplies",
    items: "Dishwasher tabs, Sanitiser, Blue cloths",
    frequency: "Quarterly",
    send_via: "whatsapp",
    contact: "+447700900004",
    last_ordered: getMockDate(-85),
    next_due: getMockDate(5),
    status: "Pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-5",
    branch: "Ranna 3 (Old Kent)",
    supplier: "Spice Route Wholesale",
    items: "Mixed spices, Basmati rice, Lentils",
    frequency: "Fortnightly",
    send_via: "whatsapp",
    contact: "+447700900005",
    last_ordered: null,
    next_due: getMockDate(4),
    status: "Pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-6",
    branch: "Ranna 4 (Walthamstow)",
    supplier: "National Dairy Co",
    items: "Milk (6x4L), Cream, Butter",
    frequency: "Weekly",
    send_via: "email",
    contact: "orders@dairy.co.uk",
    last_ordered: null,
    next_due: getMockDate(3),
    status: "Pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  
  // History Completed
  {
    id: "ord-hist-1",
    branch: "Ranna 2 (Dalston)",
    supplier: "London Fresh Supplies",
    items: "Salad, Tomatoes, Onions, Peppers",
    frequency: "Weekly",
    send_via: "whatsapp",
    contact: "+447700900001",
    last_ordered: getMockDate(-5),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-2",
    branch: "Ranna 2 (Dalston)",
    supplier: "Metro Wholesale Meats",
    items: "Chicken, Lamb, Beef mince",
    frequency: "Weekly",
    send_via: "email",
    contact: "sales@metro.co.uk",
    last_ordered: getMockDate(-7),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-3",
    branch: "Ranna 1 (BOW)",
    supplier: "Brixton Beverages Ltd",
    items: "Still water, Sparkling, Juices",
    frequency: "Fortnightly",
    send_via: "email",
    contact: "orders@brixton.co.uk",
    last_ordered: getMockDate(-14),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-4",
    branch: "Ranna 5 (Southwoodford)",
    supplier: "CleanPro Supplies",
    items: "Dishwasher tabs, Sanitiser, Blue cloths",
    frequency: "Quarterly",
    send_via: "whatsapp",
    contact: "+447700900004",
    last_ordered: getMockDate(-90),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-5",
    branch: "Ranna 3 (Old Kent)",
    supplier: "Spice Route Wholesale",
    items: "Mixed spices, Basmati rice, Lentils",
    frequency: "Fortnightly",
    send_via: "whatsapp",
    contact: "+447700900005",
    last_ordered: getMockDate(-12),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-6",
    branch: "Ranna 4 (Walthamstow)",
    supplier: "National Dairy Co",
    items: "Milk (6x4L), Cream, Butter",
    frequency: "Weekly",
    send_via: "email",
    contact: "orders@dairy.co.uk",
    last_ordered: getMockDate(-4),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-7",
    branch: "Ranna 2 (Dalston)",
    supplier: "Chef's Choice Oils",
    items: "Vegetable oil 20L, Olive oil 5L",
    frequency: "Quarterly",
    send_via: "email",
    contact: "trade@chefsoils.co.uk",
    last_ordered: getMockDate(-60),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-8",
    branch: "Ranna 1 (BOW)",
    supplier: "Packaging Direct",
    items: "Takeaway boxes, Bags, Napkins, Cups",
    frequency: "Fortnightly",
    send_via: "email",
    contact: "orders@packaging.co.uk",
    last_ordered: getMockDate(-5),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-9",
    branch: "All Branches",
    supplier: "Uniform Supplier UK",
    items: "Chef whites, Aprons, Caps",
    frequency: "Annual",
    send_via: "email",
    contact: "b2b@uniforms.co.uk",
    last_ordered: getMockDate(-120),
    next_due: null,
    status: "Completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ord-hist-10",
    branch: "Ranna 3 (Old Kent)",
    supplier: "Spice Route Wholesale",
    items: "Mixed spices, Basmati rice, Lentils",
    frequency: "Fortnightly",
    send_via: "whatsapp",
    contact: "+447700900005",
    last_ordered: getMockDate(-18),
    next_due: null,
    status: "Cancelled",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useStockOrders() {
  const { user } = useAuth()
  const supabase = createClient()

  const [orders, setOrders] = useState<StockOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data: result, error: err } = await supabase
        .from('stock_orders')
        .select('*')
        .order('next_due', { ascending: true, nullsFirst: false })

      if (err) {
        if (err.code === 'PGRST811' || err.message?.includes('does not exist')) {
          setOrders(MOCK_STOCK_ORDERS)
          setIsSyncing(false)
        } else {
          throw err
        }
      } else {
        setOrders(result as StockOrder[] || [])
        setIsSyncing(true)
      }
    } catch (err: any) {
      console.error("Error fetching stock orders:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const saveOrder = async (payload: Partial<StockOrder>) => {
    setError(null)
    try {
      if (isSyncing) {
        if (payload.id) {
          const { error: err } = await supabase
            .from('stock_orders')
            .update(payload)
            .eq('id', payload.id)
          if (err) throw err
        } else {
          const { error: err } = await supabase
            .from('stock_orders')
            .insert([payload])
          if (err) throw err
        }
        await fetchOrders()
      } else {
        // Mock State Update
        if (payload.id) {
          setOrders(prev => prev.map(o => o.id === payload.id ? { ...o, ...payload } as StockOrder : o))
        } else {
          const newOrd: StockOrder = {
            id: `mock-ord-${Date.now()}`,
            branch: payload.branch || "Ranna 2 (Dalston)",
            supplier: payload.supplier || "",
            items: payload.items || "",
            frequency: payload.frequency || "Weekly",
            send_via: payload.send_via || "email",
            contact: payload.contact || "",
            last_ordered: payload.last_ordered || null,
            next_due: payload.next_due || null,
            status: payload.status || "Pending",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
          setOrders(prev => [newOrd, ...prev])
        }
      }
    } catch (err: any) {
      console.error("Error saving order:", err)
      setError(err.message)
      throw err
    }
  }

  const deleteOrder = async (id: string) => {
    setError(null)
    try {
      if (isSyncing) {
        const { error: err } = await supabase
          .from('stock_orders')
          .delete()
          .eq('id', id)
        if (err) throw err
      }
      setOrders(prev => prev.filter(o => o.id !== id))
    } catch (err: any) {
      console.error("Error deleting order:", err)
      setError(err.message)
    }
  }

  const updateStatus = async (id: string, status: StockOrder['status']) => {
    const updates: Partial<StockOrder> = { status }
    if (status === 'Sent') {
      updates.last_ordered = new Date().toISOString().split('T')[0]
    }
    await saveOrder({ id, ...updates })
  }

  const reorder = async (order: StockOrder) => {
    const nextDue = getNextDueDate(order.frequency)
    const newOrder: Partial<StockOrder> = {
      branch: order.branch,
      supplier: order.supplier,
      items: order.items,
      frequency: order.frequency,
      send_via: order.send_via,
      contact: order.contact,
      status: 'Pending',
      next_due: nextDue,
      last_ordered: null
    }
    await saveOrder(newOrder)
  }

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  return { orders, loading, error, isSyncing, refresh: fetchOrders, saveOrder, deleteOrder, updateStatus, reorder }
}
