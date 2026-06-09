"use client"

import { useState } from "react"
import { useStockOrders, StockOrder } from "@/hooks/useStockOrders"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { generateOrderMessage, formatDate, todayISO } from "@/lib/utils"
import {
  Send, Plus, MessageCircle, Mail, Check, X, Search, AlertTriangle, ShoppingCart, HelpCircle, Edit2, Trash2,
} from "lucide-react"

export default function ActiveOrdersPage() {
  const { user } = useAuth()
  const { orders, loading, error, isSyncing, saveOrder, deleteOrder, updateStatus } = useStockOrders()
  
  const [search, setSearch] = useState("")
  const [branchFilter, setBranchFilter] = useState("all")
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Partial<StockOrder> | null>(null)
  
  // Form State
  const [formSupplier, setFormSupplier] = useState("")
  const [formItems, setFormItems] = useState("")
  const [formContact, setFormContact] = useState("")
  const [formBranch, setFormBranch] = useState("Ranna 2 (Dalston)")
  const [formFrequency, setFormFrequency] = useState<StockOrder['frequency']>("Weekly")
  const [formSendVia, setFormSendVia] = useState<StockOrder['send_via']>("email")
  const [formNextDue, setFormNextDue] = useState(todayISO())

  // Filter for active orders (Pending and Sent)
  const activeOrders = orders.filter(o => o.status === "Pending" || o.status === "Sent")

  const filteredOrders = activeOrders.filter(o => {
    const matchesSearch = !search || 
      o.supplier.toLowerCase().includes(search.toLowerCase()) ||
      o.items.toLowerCase().includes(search.toLowerCase())
    
    const matchesBranch = branchFilter === "all" || o.branch === branchFilter
    return matchesSearch && matchesBranch
  })

  // Aggregated Stats
  const totalActive = activeOrders.length
  const pendingCount = activeOrders.filter(o => o.status === "Pending").length
  const sentCount = activeOrders.filter(o => o.status === "Sent").length

  const branches = ["Ranna 2 (Dalston)", "Ranna 1 (BOW)", "Ranna 5 (Southwoodford)", "Ranna 3 (Old Kent)", "Ranna 4 (Walthamstow)"]

  const openAddModal = () => {
    setEditingOrder(null)
    setFormSupplier("")
    setFormItems("")
    setFormContact("")
    setFormBranch("Ranna 2 (Dalston)")
    setFormFrequency("Weekly")
    setFormSendVia("email")
    setFormNextDue(todayISO())
    setModalOpen(true)
  }

  const openEditModal = (order: StockOrder) => {
    setEditingOrder(order)
    setFormSupplier(order.supplier)
    setFormItems(order.items)
    setFormContact(order.contact)
    setFormBranch(order.branch)
    setFormFrequency(order.frequency)
    setFormSendVia(order.send_via)
    setFormNextDue(order.next_due || todayISO())
    setModalOpen(true)
  }

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload: Partial<StockOrder> = {
      supplier: formSupplier,
      items: formItems,
      contact: formContact,
      branch: formBranch,
      frequency: formFrequency,
      send_via: formSendVia,
      next_due: formNextDue
    }

    if (editingOrder) {
      payload.id = editingOrder.id
    } else {
      payload.status = "Pending"
    }

    try {
      await saveOrder(payload)
      toast.success(editingOrder ? "Order updated successfully" : "New active order created")
      setModalOpen(false)
    } catch (err: any) {
      toast.error(err.message || "Failed to save order")
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this order request?")) {
      await deleteOrder(id)
      toast.success("Order deleted")
    }
  }

  const handleSendOrder = (order: StockOrder) => {
    const msg = generateOrderMessage(order.supplier, order.items, order.branch)
    if (order.send_via === "whatsapp") {
      window.open(`https://wa.me/${order.contact.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank")
    } else {
      window.open(`mailto:${order.contact}?subject=Stock Order — ${order.supplier}&body=${encodeURIComponent(msg)}`, "_blank")
    }
    updateStatus(order.id, "Sent")
    toast.success(`Order sent to ${order.supplier}. Status updated to Sent.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="All Active Orders" 
          description="Manage pending and sent supplier stock requests across all stores." 
        />
        {user?.role !== "staff" && (
          <Button size="sm" className="gap-1.5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openAddModal}>
            <Plus className="h-4 w-4" /> Create Order
          </Button>
        )}
      </div>

      {!isSyncing && !loading && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 max-w-3xl">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-800">Database Connection Fallback</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The `stock_orders` table is not initialized. Running simulation. Apply migration script in `supabase/migrations/15_stock_orders_module.sql` to connect database.
            </p>
          </div>
        </div>
      )}

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-slate-900 border-slate-800 text-white">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Active Orders</p>
            <p className="text-2xl font-bold mt-0.5">{totalActive}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg">
            <Send className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Pending Send</p>
            <p className="text-2xl font-bold mt-0.5 text-amber-600 dark:text-amber-400">{pendingCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border-slate-200 dark:border-slate-850">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Sent (Awaiting Delivery)</p>
            <p className="text-2xl font-bold mt-0.5 text-blue-600 dark:text-blue-400">{sentCount}</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-3 bg-muted/30 p-3 rounded-lg border">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by supplier or items..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="pl-9 bg-background" 
          />
        </div>

        <div className="w-full md:w-48">
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Filter Store" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stores</SelectItem>
              {branches.map(b => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Table */}
      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={8} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Supplier</th>
                  <th className="px-6 py-3 font-medium">Items</th>
                  <th className="px-6 py-3 font-medium">Store</th>
                  <th className="px-6 py-3 font-medium">Next Due</th>
                  <th className="px-6 py-3 font-medium">Send Mode</th>
                  <th className="px-6 py-3 font-medium">Last Ordered</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredOrders.map(o => {
                  const statusColors = {
                    Pending: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900",
                    Sent: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900",
                    Completed: "bg-emerald-100 text-emerald-800 border-emerald-250 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900",
                    Cancelled: "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
                  }

                  return (
                    <tr key={o.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground">{o.supplier}</td>
                      <td className="px-6 py-4 text-xs text-muted-foreground max-w-[200px] truncate" title={o.items}>
                        {o.items}
                      </td>
                      <td className="px-6 py-4">{o.branch}</td>
                      <td className="px-6 py-4 text-xs font-mono text-muted-foreground">{o.next_due ? formatDate(o.next_due) : "—"}</td>
                      <td className="px-6 py-4">
                        {o.send_via === "whatsapp" ? (
                          <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 text-xs font-medium">
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 text-xs font-medium">
                            <Mail className="h-3.5 w-3.5" /> Email
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-muted-foreground">{o.last_ordered ? formatDate(o.last_ordered) : "—"}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${statusColors[o.status]}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {o.status === "Pending" && (
                            <Button 
                              size="sm" 
                              className="h-7 px-2 text-xs bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 font-medium gap-1"
                              onClick={() => handleSendOrder(o)}
                            >
                              <Send className="h-3 w-3" /> Send
                            </Button>
                          )}
                          {o.status === "Sent" && (
                            <Button 
                              size="sm" 
                              className="h-7 px-2 text-xs bg-emerald-600 text-white hover:bg-emerald-700 font-medium gap-1"
                              onClick={() => updateStatus(o.id, "Completed")}
                            >
                              <Check className="h-3 w-3" /> Received
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            onClick={() => openEditModal(o)}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                            onClick={() => handleDelete(o.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                      No active orders found matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingOrder ? "Edit Order Information" : "Create New Active Order"}</DialogTitle>
            <DialogDescription>
              {editingOrder ? "Update contact information or due dates for this supplier." : "Configure a new purchase request order that will be sent via WhatsApp or Email."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveOrder} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ordSupplier">Supplier Name</Label>
              <Input 
                id="ordSupplier" 
                placeholder="e.g. London Fresh Supplies" 
                value={formSupplier} 
                onChange={e => setFormSupplier(e.target.value)} 
                required 
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ordItems">Order Items</Label>
              <Input 
                id="ordItems" 
                placeholder="e.g. Rice, Lentils, Oil, Flour" 
                value={formItems} 
                onChange={e => setFormItems(e.target.value)} 
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ordContact">Contact (Phone or Email)</Label>
                <Input 
                  id="ordContact" 
                  placeholder="+447700 or orders@..." 
                  value={formContact} 
                  onChange={e => setFormContact(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ordNextDue">Next Due Date</Label>
                <Input 
                  id="ordNextDue" 
                  type="date" 
                  value={formNextDue} 
                  onChange={e => setFormNextDue(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1.5">
                <Label>Store Branch</Label>
                <Select value={formBranch} onValueChange={setFormBranch}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map(b => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                    <SelectItem value="All Branches">All Stores</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Frequency</Label>
                <Select value={formFrequency} onValueChange={(val: any) => setFormFrequency(val)}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Fortnightly">Fortnightly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                    <SelectItem value="Annual">Annual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Send Via</Label>
                <Select value={formSendVia} onValueChange={(val: any) => setFormSendVia(val)}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Send Via" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Save Order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
