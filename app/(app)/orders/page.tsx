"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_ORDERS } from "@/lib/mock-data"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatDate, generateOrderMessage } from "@/lib/utils"
import { ShoppingCart, Plus, Send, MessageSquare, Mail, Calendar, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { StockOrderItem } from "@/types/database"

export default function OrdersPage() {
  const { user } = useAuth()
  const { selectedBranch, branches } = useBranch()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [items, setItems] = useState<StockOrderItem[]>([{ name: "", quantity: "" }])
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ supplier_name: "", supplier_email: "", supplier_phone: "", frequency: "", next_due: "", send_via: "email" as "email" | "whatsapp" })

  useEffect(() => { if (user) fetchOrders() }, [user, selectedBranch])

  const fetchOrders = async () => {
    setLoading(true)
    if (USE_MOCK) { setOrders(MOCK_ORDERS); setLoading(false); return }
    const supabase = createClient()
    let query = supabase.from("stock_orders").select("*, branches(name)").order("next_due", { ascending: true })
    if (user?.role !== "admin") query = query.eq("branch_id", selectedBranch?.id || "")
    else if (selectedBranch) query = query.eq("branch_id", selectedBranch.id)
    const { data } = await query
    setOrders(data || [])
    setLoading(false)
  }

  const sendOrder = async (order: any) => {
    const message = generateOrderMessage(order.supplier_name, order.items)
    const encoded = encodeURIComponent(message)
    if (order.send_via === "whatsapp") {
      const phone = order.supplier_phone?.replace(/\D/g, "") || ""
      window.open(`https://wa.me/${phone}?text=${encoded}`, "_blank")
    } else {
      window.open(`mailto:${order.supplier_email}?subject=Order from Ranna Restaurant Group&body=${encoded}`, "_blank")
    }
    if (USE_MOCK) {
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: "sent", last_ordered: new Date().toISOString() } : o))
      toast.success("Order sent and logged"); return
    }
    const supabase = createClient()
    await supabase.from("stock_orders").update({ status: "sent", last_ordered: new Date().toISOString() }).eq("id", order.id)
    toast.success("Order sent and logged"); fetchOrders()
  }

  const createOrder = async () => {
    if (!form.supplier_name || !form.frequency) { toast.error("Fill in supplier name and frequency"); return }
    if (items.some((i) => !i.name)) { toast.error("Fill in all item names"); return }
    setSaving(true)
    if (USE_MOCK) {
      const newOrder = { id: `o${Date.now()}`, ...form, branch_id: selectedBranch?.id || "b1", items, status: "pending" as const, last_ordered: null, branches: { name: selectedBranch?.name } }
      setOrders((prev) => [newOrder, ...prev])
      toast.success("Order created"); setShowCreate(false); setItems([{ name: "", quantity: "" }]); setSaving(false); return
    }
    const supabase = createClient()
    await supabase.from("stock_orders").insert({ ...form, branch_id: selectedBranch?.id || "", items, status: "pending" })
    toast.success("Order created"); setShowCreate(false); setItems([{ name: "", quantity: "" }]); fetchOrders(); setSaving(false)
  }

  const dueThisWeek = orders.filter((o) => {
    if (!o.next_due) return false
    const due = new Date(o.next_due), now = new Date(), week = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    return due >= now && due <= week
  })

  return (
    <div>
      <PageHeader title="Stock & Orders" description="Manage supplier orders and track order schedules">
        {user?.role !== "staff" && <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" /> New Supplier</Button>}
      </PageHeader>

      {dueThisWeek.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2"><Calendar className="h-4 w-4" /> Due This Week ({dueThisWeek.length})</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dueThisWeek.map((order) => (
              <Card key={order.id} className="border-amber-200 bg-amber-50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div><p className="font-semibold">{order.supplier_name}</p><p className="text-xs text-muted-foreground">Due: {formatDate(order.next_due)}</p></div>
                    <Badge variant={order.send_via === "whatsapp" ? "success" : "info"}>{order.send_via === "whatsapp" ? <MessageSquare className="h-3 w-3 mr-1" /> : <Mail className="h-3 w-3 mr-1" />}{order.send_via}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{order.items.length} items</p>
                  <Button size="sm" className="w-full" onClick={() => sendOrder(order)}><Send className="h-3.5 w-3.5 mr-1" /> Send Order</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">All Suppliers & Orders</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          : orders.length === 0 ? <EmptyState icon={ShoppingCart} title="No orders set up" description="Add your first supplier to start scheduling orders."><Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" /> Add Supplier</Button></EmptyState>
          : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="hidden md:table-cell">Frequency</TableHead>
                  <TableHead className="hidden sm:table-cell">Next Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Last Ordered</TableHead>
                  <TableHead>Send Via</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.supplier_name}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{order.frequency}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm">{formatDate(order.next_due)}</TableCell>
                    <TableCell><Badge variant={order.status === "sent" ? "success" : order.status === "received" ? "info" : "warning"}>{order.status}</Badge></TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDate(order.last_ordered)}</TableCell>
                    <TableCell>{order.send_via === "whatsapp" ? <Badge variant="success"><MessageSquare className="h-3 w-3 mr-1" />WhatsApp</Badge> : <Badge variant="info"><Mail className="h-3 w-3 mr-1" />Email</Badge>}</TableCell>
                    <TableCell><Button size="sm" variant="outline" onClick={() => sendOrder(order)}><Send className="h-3.5 w-3.5 mr-1" /> Send</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>New Supplier / Order</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-2"><Label>Supplier Name</Label><Input placeholder="e.g. London Fresh Supplies" value={form.supplier_name} onChange={(e) => setForm((p) => ({ ...p, supplier_name: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Supplier Email</Label><Input type="email" placeholder="orders@supplier.com" value={form.supplier_email} onChange={(e) => setForm((p) => ({ ...p, supplier_email: e.target.value }))} /></div>
              <div className="space-y-2"><Label>WhatsApp Number</Label><Input placeholder="+44 7700 900000" value={form.supplier_phone} onChange={(e) => setForm((p) => ({ ...p, supplier_phone: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Frequency</Label>
                <Select onValueChange={(v) => setForm((p) => ({ ...p, frequency: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>{["Daily", "Twice Weekly", "Weekly", "Fortnightly", "Monthly"].map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Next Order Due</Label><Input type="date" value={form.next_due} onChange={(e) => setForm((p) => ({ ...p, next_due: e.target.value }))} /></div>
              <div className="col-span-2 space-y-2"><Label>Send Via</Label>
                <Select defaultValue="email" onValueChange={(v) => setForm((p) => ({ ...p, send_via: v as "email" | "whatsapp" }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="email">Email</SelectItem><SelectItem value="whatsapp">WhatsApp</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between"><Label>Order Items</Label><Button type="button" size="sm" variant="outline" onClick={() => setItems([...items, { name: "", quantity: "" }])}><Plus className="h-3.5 w-3.5" /> Add Item</Button></div>
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input placeholder="Item name" value={item.name} onChange={(e) => setItems(items.map((i, j) => j === idx ? { ...i, name: e.target.value } : i))} className="flex-1" />
                  <Input placeholder="Qty" value={item.quantity} onChange={(e) => setItems(items.map((i, j) => j === idx ? { ...i, quantity: e.target.value } : i))} className="w-24" />
                  {items.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => setItems(items.filter((_, j) => j !== idx))}>×</Button>}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button onClick={createOrder} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Create Order</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
