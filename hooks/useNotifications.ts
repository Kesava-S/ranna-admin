"use client"

import { useState } from "react"
import { NOTIFICATIONS, type Notification } from "@/lib/mock-data"

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS)

  const unreadCount = notifications.filter(n => !n.is_read).length

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  return { notifications, unreadCount, markAsRead, markAllAsRead }
}
