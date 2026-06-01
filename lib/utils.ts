import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—"
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "—"
  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function getExpiryStatus(expiryDate: string | null | undefined): "valid" | "expiring" | "expired" {
  if (!expiryDate) return "valid"
  const expiry = new Date(expiryDate)
  const now = new Date()
  const days = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (days < 0) return "expired"
  if (days <= 30) return "expiring"
  return "valid"
}

export function getDaysUntilExpiry(expiryDate: string | null | undefined): number | null {
  if (!expiryDate) return null
  const expiry = new Date(expiryDate)
  const now = new Date()
  return Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

export function generateOrderMessage(supplier: string, items: string, branch: string): string {
  const date = new Date().toLocaleDateString("en-GB")
  return `Hello,\n\nPlease process the following order from Ranna Restaurant Group — ${branch} (${date}):\n\n${items}\n\nKind regards,\nRanna Admin Team`
}

export type StatusVariant = "success" | "warning" | "danger" | "secondary" | "info" | "default"

export function statusToVariant(status: string): StatusVariant {
  const s = status.toLowerCase()
  if (["valid", "active", "completed", "displayed", "sent"].includes(s)) return "success"
  if (["expiring soon", "in progress", "pending", "needs replacing"].includes(s)) return "warning"
  if (["expired", "overdue", "missing"].includes(s)) return "danger"
  if (["not started"].includes(s)) return "secondary"
  if (["info"].includes(s)) return "info"
  return "default"
}

export function todayISO(): string {
  return new Date().toISOString().split("T")[0]
}
