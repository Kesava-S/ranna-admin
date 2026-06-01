"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { USE_MOCK, MOCK_NOTIFICATIONS } from "@/lib/mock-data"
import type { Notification } from "@/types/database"
import { useAuth } from "./useAuth"

export function useNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>(
    USE_MOCK ? MOCK_NOTIFICATIONS as Notification[] : []
  )
  const [unreadCount, setUnreadCount] = useState(
    USE_MOCK ? MOCK_NOTIFICATIONS.filter((n) => !n.is_read).length : 0
  )
  const supabase = USE_MOCK ? null : createClient()

  useEffect(() => {
    if (USE_MOCK || !user) return

    const fetchNotifications = async () => {
      const { data } = await supabase!
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50)
      if (data) {
        setNotifications(data)
        setUnreadCount(data.filter((n) => !n.is_read).length)
      }
    }
    fetchNotifications()

    const channel = supabase!
      .channel("notifications")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, (payload) => {
        setNotifications((prev) => [payload.new as Notification, ...prev])
        setUnreadCount((prev) => prev + 1)
      })
      .subscribe()

    return () => { supabase!.removeChannel(channel) }
  }, [user])

  const markAsRead = async (id: string) => {
    if (USE_MOCK) {
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n))
      setUnreadCount((prev) => Math.max(0, prev - 1))
      return
    }
    await supabase!.from("notifications").update({ is_read: true }).eq("id", id)
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n))
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const markAllAsRead = async () => {
    if (USE_MOCK) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      setUnreadCount(0)
      return
    }
    if (!user) return
    await supabase!.from("notifications").update({ is_read: true }).eq("user_id", user.id)
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    setUnreadCount(0)
  }

  return { notifications, unreadCount, markAsRead, markAllAsRead }
}
