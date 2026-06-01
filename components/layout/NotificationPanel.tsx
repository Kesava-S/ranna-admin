"use client"

import { useEffect, useRef } from "react"
import { X, Bell, FileText, ClipboardList, ShoppingCart, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useNotifications } from "@/hooks/useNotifications"
import { formatDateTime } from "@/lib/utils"
import { cn } from "@/lib/utils"

const typeIcon = (type: string) => {
  if (type === "document_expiring") return <FileText className="h-4 w-4 text-amber-600" />
  if (type === "log_overdue") return <ClipboardList className="h-4 w-4 text-red-600" />
  if (type === "order_due") return <ShoppingCart className="h-4 w-4 text-purple-600" />
  return <Bell className="h-4 w-4 text-blue-600" />
}

interface NotificationPanelProps {
  open: boolean
  onClose: () => void
}

export function NotificationPanel({ open, onClose }: NotificationPanelProps) {
  const { notifications, markAsRead, markAllAsRead } = useNotifications()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    if (open) document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open, onClose])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    if (open) document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={ref}
      className="fixed top-14 right-0 z-40 w-80 h-[calc(100vh-3.5rem)] bg-background border-l shadow-xl flex flex-col"
    >
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="font-semibold text-sm">Notifications</h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={markAllAsRead}>
            Mark all read
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y">
        {notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-12">No notifications</p>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              className={cn("flex gap-3 p-4 cursor-pointer hover:bg-muted/40 transition-colors", !n.is_read && "bg-blue-50/60")}
              onClick={() => markAsRead(n.id)}
            >
              <div className="shrink-0 mt-0.5">{typeIcon(n.type)}</div>
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm leading-snug", !n.is_read && "font-medium")}>{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatDateTime(n.created_at)}</p>
              </div>
              {!n.is_read && (
                <div className="shrink-0 mt-1">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
