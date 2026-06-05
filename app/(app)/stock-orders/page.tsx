"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { Send, Plus, MessageCircle, Mail } from "lucide-react"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BRANCHES } from "@/lib/mock-data"
import { generateOrderMessage, formatDate, todayISO } from "@/lib/utils"
import type { StockOrder } from "@/lib/mock-data"

const FREQUENCIES = ["Weekly", "Fortnightly", "Quarterly", "Annual"] as const
type Frequency = typeof FREQUENCIES[number]

const addSchema = z.object({
  supplier:   z.string().min(2),
  items:      z.string().min(2),
  frequency:  z.string().min(1),
  branch:     z.string().min(1),
  contact:    z.string().min(1),
  send_via:   z.string().min(1),
  next_due:   z.string().min(1),
})

type AddForm = z.infer<typeof addSchema>

import { usePageLoad } from "@/hooks/usePageLoad"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Loader2 } from "lucide-react"

function StockOrdersInner() {
  const searchParams = useSearchParams()
  const defaultTab  = (searchParams.get("tab") ?? "Weekly") as Frequency
  const { user } = useAuth()
  const { stockOrders, updateOrderStatus, addOrder } = useMockData()

  const [addOpen, setAddOpen]       = useState(false)
  const [confirmId, setConfirmId]   = useState<string | null>(null)
  const [pendingOrder, setPending]  = useState<StockOrder | null>(null)
  const [sending, setSending]       = useState(false)
  const isLoading = usePageLoad()

  const visible = user?.role === "admin"
    ? stockOrders
    : stockOrders.filter(o => o.branch === user?.branch || o.branch === "All Branches")

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<AddForm>({
    resolver: zodResolver(addSchema),
    defaultValues: { frequency: "Weekly", send_via: "email", branch: user?.branch ?? "" },
  })

  const handleSendOrder = (order: StockOrder) => {
    setPending(order)
    setConfirmId(order.id)
  }

  const confirmSend = () => {
    if (!pendingOrder) return
    setSending(true)
    setTimeout(() => {
      const msg = generateOrderMessage(pendingOrder.supplier, pendingOrder.items, pendingOrder.branch)
      if (pendingOrder.send_via === "whatsapp") {
        window.open(`https://wa.me/${pendingOrder.contact.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank")
      } else {
        window.open(`mailto:${pendingOrder.contact}?subject=Stock Order — ${pendingOrder.supplier}&body=${encodeURIComponent(msg)}`, "_blank")
      }
      updateOrderStatus(pendingOrder.id, "Sent")
      toast.success(`Order sent to ${pendingOrder.supplier}`)
      setConfirmId(null)
      setPending(null)
      setSending(false)
    }, 600)
  }

  const onAddSubmit = (data: AddForm) => {
    addOrder({
      branch: data.branch, supplier: data.supplier, items: data.items,
      frequency: data.frequency, send_via: data.send_via, contact: data.contact,
      last_ordered: "", next_due: data.next_due, status: "Pending",
    })
    toast.success("Order added")
    reset()
    setAddOpen(false)
  }

  const columns: Column<StockOrder>[] = [
    { key: "supplier", header: "Supplier",    sortable: true, render: row => <span className="font-medium">{row.supplier}</span> },
    { key: "items",    header: "Items",        render: row => <span className="text-xs text-muted-foreground max-w-[200px] block truncate">{row.items}</span> },
    { key: "branch",   header: "Branch",       sortable: true },
    {
      key: "send_via", header: "Send Via",
      render: row => row.send_via === "whatsapp"
        ? <span className="flex items-center gap-1 text-green-700 text-xs"><MessageCircle className="h-3 w-3" />WhatsApp</span>
        : <span className="flex items-center gap-1 text-blue-700 text-xs"><Mail className="h-3 w-3" />Email</span>,
    },
    { key: "next_due",      header: "Next Due",     sortable: true, render: row => formatDate(row.next_due) },
    { key: "last_ordered",  header: "Last Ordered", sortable: true, render: row => row.last_ordered ? formatDate(row.last_ordered) : "—" },
    { key: "status",        header: "Status",       render: row => <StatusBadge status={row.status} /> },
    {
      key: "actions", header: "Actions",
      render: row => (
        <Button
          size="sm" variant={row.status === "Sent" ? "outline" : "default"}
          className="h-7 px-2 text-xs"
          disabled={row.status === "Sent"}
          onClick={() => handleSendOrder(row)}
        >
          <Send className="h-3 w-3 mr-1" />
          {row.status === "Sent" ? "Sent" : "Send Order"}
        </Button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Stock Orders" description="Manage supplier orders by frequency">
        {user?.role !== "staff" && (
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Order
          </Button>
        )}
      </PageHeader>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-4">
          {FREQUENCIES.map(f => (
            <TabsTrigger key={f} value={f}>
              {f} <span className="ml-1.5 text-xs text-muted-foreground">({visible.filter(o => o.frequency === f).length})</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {isLoading ? (
          <TableSkeleton rows={5} columns={8} />
        ) : (
          FREQUENCIES.map(f => (
            <TabsContent key={f} value={f}>
              <DataTable
                data={visible.filter(o => o.frequency === f)}
                columns={columns}
                emptyMessage={`No ${f.toLowerCase()} orders.`}
                searchKeys={["supplier", "branch", "items"]}
              />
            </TabsContent>
          ))
        )}
      </Tabs>

      {/* Add Order Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add New Order</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-3">
            {[
              { name: "supplier" as const, label: "Supplier Name", placeholder: "e.g. London Fresh Supplies" },
              { name: "items" as const,    label: "Items",          placeholder: "e.g. Chicken, Lamb, Salad" },
              { name: "contact" as const,  label: "Contact (phone or email)", placeholder: "+447700... or orders@..." },
              { name: "next_due" as const, label: "Next Due Date",  type: "date" },
            ].map(f => (
              <div key={f.name} className="space-y-1">
                <Label>{f.label}</Label>
                <Input type={f.type ?? "text"} placeholder={f.placeholder} {...register(f.name)} />
                {errors[f.name] && <p className="text-xs text-destructive">{errors[f.name]?.message}</p>}
              </div>
            ))}
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label>Frequency</Label>
                <Select onValueChange={v => setValue("frequency", v)} defaultValue="Weekly">
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{FREQUENCIES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Branch</Label>
                <Select onValueChange={v => setValue("branch", v)} defaultValue={user?.branch ?? ""} disabled={user?.role !== "admin"}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{BRANCHES.map(b => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Send Via</Label>
                <Select onValueChange={v => setValue("send_via", v)} defaultValue="email">
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit">Add Order</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmId}
        onOpenChange={o => { if (!o) { setConfirmId(null); setPending(null) } }}
        title="Send this order?"
        description={pendingOrder ? `This will open ${pendingOrder.send_via === "whatsapp" ? "WhatsApp" : "your email"} with a pre-filled order to ${pendingOrder.supplier}.` : ""}
        confirmLabel={sending ? "Sending..." : "Send Order"}
        onConfirm={confirmSend}
      />
    </div>
  )
}

export default function StockOrdersPage() {
  return (
    <Suspense>
      <StockOrdersInner />
    </Suspense>
  )
}
