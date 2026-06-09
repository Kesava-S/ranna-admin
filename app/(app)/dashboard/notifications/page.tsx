"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface Notification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    title: "Leave Request Submitted",
    message: "Your leave request for 15–20 June 2026 has been received and is currently pending manager approval. You will be notified once a decision is made.",
    time: "2 hours ago",
    read: false,
  },
  {
    id: "n2",
    title: "New Shift Added to Your Rota",
    message: "A new shift has been added for Saturday 14 June 2026, 09:00–17:00 at Ranna 2 (Dalston). Please confirm you have seen this update.",
    time: "1 day ago",
    read: false,
  },
  {
    id: "n3",
    title: "Certificate Expiry Reminder",
    message: "Your Food Hygiene Level 2 certificate is due to expire within 30 days. Please arrange renewal and upload the new certificate.",
    time: "2 days ago",
    read: true,
  },
  {
    id: "n4",
    title: "Shift Swap Request from Jamie Davis",
    message: "Jamie Davis has requested to swap the Thursday 12 June shift with you. Please speak to your manager to confirm or decline.",
    time: "3 days ago",
    read: true,
  },
  {
    id: "n5",
    title: "Rota Published for Next Week",
    message: "The weekly rota for 16–22 June 2026 has been published. Please log in and check your assigned shifts.",
    time: "5 days ago",
    read: true,
  },
]

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS)
  const [selected, setSelected] = useState<Notification | null>(null)

  const unread = notifications.filter((n) => !n.read).length

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    setSelected((prev) => (prev?.id === id ? { ...prev, read: true } : prev))
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        description={
          unread > 0
            ? `You have ${unread} unread notification${unread !== 1 ? "s" : ""}.`
            : "All notifications have been read."
        }
      />

      <div className="divide-y rounded-lg border bg-card">
        {notifications.map((n) => (
          <button
            key={n.id}
            onClick={() => setSelected(n)}
            className="w-full text-left px-4 py-4 hover:bg-muted/50 transition-colors flex items-start gap-3"
          >
            {/* Read / unread indicator */}
            <span
              className={cn(
                "mt-1.5 h-2 w-2 rounded-full shrink-0",
                n.read
                  ? "bg-transparent border border-slate-300"
                  : "bg-primary"
              )}
            />
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm", !n.read && "font-semibold")}>{n.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{n.message}</p>
            </div>
            <span className="text-xs text-muted-foreground shrink-0 ml-3 mt-0.5 whitespace-nowrap">
              {n.time}
            </span>
          </button>
        ))}
      </div>

      {/* Notification detail modal */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="pr-6 leading-snug">{selected.title}</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground leading-relaxed py-1">
              {selected.message}
            </p>
            <p className="text-xs text-muted-foreground">{selected.time}</p>
            <DialogFooter className="mt-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              {!selected.read && (
                <Button onClick={() => markRead(selected.id)}>
                  Mark as Read
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
