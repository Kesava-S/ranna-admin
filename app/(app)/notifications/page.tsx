"use client"

import { useAuth } from "@/hooks/useAuth"
import { useNotifications } from "@/hooks/useNotifications"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/EmptyState"
import { formatDateTime } from "@/lib/utils"
import { cn } from "@/lib/utils"
import {
  Bell, FileText, ClipboardList, ShoppingCart,
  GraduationCap, CheckCheck, AlertTriangle
} from "lucide-react"

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  document_expiring: { icon: FileText, color: "text-amber-600", label: "Document Expiring" },
  log_overdue: { icon: ClipboardList, color: "text-red-600", label: "Log Overdue" },
  order_due: { icon: ShoppingCart, color: "text-purple-600", label: "Order Due" },
  training_overdue: { icon: GraduationCap, color: "text-blue-600", label: "Training Overdue" },
  general: { icon: AlertTriangle, color: "text-slate-600", label: "General" },
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const { notifications, markAsRead, markAllAsRead } = useNotifications()

  const unread = notifications.filter((n) => !n.is_read)

  return (
    <div>
      <PageHeader title="Notifications" description="Stay on top of alerts, reminders, and compliance updates">
        {unread.length > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        )}
      </PageHeader>

      {notifications.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Bell}
              title="No notifications"
              description="You're all caught up! Alerts for expiring documents, overdue logs, and order reminders will appear here."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const config = TYPE_CONFIG[n.type] || TYPE_CONFIG.general
            const Icon = config.icon
            return (
              <Card
                key={n.id}
                className={cn("transition-colors cursor-pointer", !n.is_read && "border-primary/30 bg-primary/5")}
                onClick={() => !n.is_read && markAsRead(n.id)}
              >
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={cn("rounded-full p-2 shrink-0", !n.is_read ? "bg-primary/10" : "bg-muted")}>
                    <Icon className={cn("h-4 w-4", config.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Badge variant="secondary" className="text-xs">{config.label}</Badge>
                      {!n.is_read && <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                    <p className="text-sm">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDateTime(n.created_at)}</p>
                  </div>
                  {!n.is_read && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="shrink-0 text-xs"
                      onClick={(e) => { e.stopPropagation(); markAsRead(n.id) }}
                    >
                      Mark read
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
