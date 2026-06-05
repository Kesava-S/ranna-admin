"use client"

import { useState } from "react"
import { Bell, ChevronDown, MapPin, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/hooks/useAuth"
import { useBranch } from "@/hooks/useBranch"
import { useNotifications } from "@/hooks/useNotifications"
import { NotificationPanel } from "./NotificationPanel"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface NavbarProps {
  onMobileMenuClick: () => void
}

export function Navbar({ onMobileMenuClick }: NavbarProps) {
  const { user } = useAuth()
  const { branches, selectedBranch, setSelectedBranch } = useBranch()
  const { unreadCount } = useNotifications()
  const [notifOpen, setNotifOpen] = useState(false)
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    localStorage.removeItem('ranna_role')
    localStorage.removeItem('ranna_user')
    localStorage.removeItem('ranna_auth')
    localStorage.removeItem('role')
    router.push('/login')
  }

  return (
    <>
      <header className="h-14 border-b bg-background flex items-center gap-3 px-4 shrink-0 z-30">
        <Button variant="ghost" size="icon" className="md:hidden h-8 w-8" onClick={onMobileMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>

        <span className="font-bold text-sm md:hidden">Ranna Admin</span>

        {user?.role === "admin" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 max-w-[200px] hidden md:flex">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="truncate text-sm">{selectedBranch?.name ?? "All Branches"}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuLabel>Filter by Branch</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {branches.map(b => (
                <DropdownMenuItem
                  key={b.id}
                  onClick={() => setSelectedBranch(b)}
                  className={selectedBranch?.id === b.id ? "bg-accent" : ""}
                >
                  {b.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {user?.role !== "admin" && selectedBranch && (
          <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{selectedBranch.name}</span>
          </div>
        )}

        <div className="flex-1" />

        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={() => setNotifOpen(o => !o)}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <span className="text-sm max-w-[120px] truncate">{user?.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="font-normal">
              <p className="font-medium">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}{user?.branch ? ` · ${user.branch}` : ""}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setConfirmLogoutOpen(true); }} className="text-destructive">
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <ConfirmDialog
        open={confirmLogoutOpen}
        onOpenChange={setConfirmLogoutOpen}
        onConfirm={handleLogout}
        title="Confirm Logout"
        description="Are you sure you want to log out of Ranna Admin?"
        confirmLabel="Log Out"
        destructive
      />

      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
    </>
  )
}
