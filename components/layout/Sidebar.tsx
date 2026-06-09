"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
  LayoutDashboard, FolderOpen, Shield, ShoppingCart, DollarSign,
  Users, Megaphone, GraduationCap, Settings2, BarChart3, User,
  Clock, Store, ClipboardList, FileText, UtensilsCrossed,
  LogOut, Menu, ChevronLeft, X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  activePrefix?: string
}

// ─── Admin (owner) ────────────────────────────────────────────────────────
const NAV_ADMIN: NavItem[] = [
  { label: "Dashboard",          href: "/dashboard",          icon: LayoutDashboard },
  // { label: "Document Vault",     href: "/document-vault",     icon: FolderOpen },
  // { label: "Compliance",         href: "/compliance",         icon: Shield },
  // { label: "Stock & Orders",     href: "/stock-orders",       icon: ShoppingCart },
  // { label: "Finance",            href: "/finance",            icon: DollarSign },
  // { label: "HR & People",        href: "/hr-people",          icon: Users },
  // { label: "Marketing",          href: "/marketing",          icon: Megaphone },
  // { label: "Training",           href: "/training",           icon: GraduationCap },
  { label: "Staff Maintenance",  href: "/staff-maintenance",  icon: Settings2 },
  // { label: "Reports",            href: "/reports",            icon: BarChart3 },
  // { label: "My Profile",         href: "/profile/personal",   icon: User, activePrefix: "/profile" },
]

// ─── Manager ──────────────────────────────────────────────────────────────
const NAV_MANAGER: NavItem[] = [
  { label: "Dashboard",          href: "/dashboard",          icon: LayoutDashboard },
  { label: "My Store",           href: "/store",              icon: Store },
  { label: "Compliance",         href: "/compliance",         icon: Shield },
  { label: "Stock & Orders",     href: "/stock-orders",       icon: ShoppingCart },
  { label: "Rota & Attendance",  href: "/rota",               icon: Clock },
  { label: "Staff Management",   href: "/hr/staff-paperwork", icon: Users, activePrefix: "/hr" },
  { label: "Reports",            href: "/reports",            icon: BarChart3 },
  { label: "My Profile",         href: "/profile/personal",   icon: User, activePrefix: "/profile" },
]

// ─── Staff ────────────────────────────────────────────────────────────────
const NAV_STAFF: NavItem[] = [
  { label: "Dashboard",  href: "/dashboard",        icon: LayoutDashboard, activePrefix: "/dashboard" },
  { label: "My Profile", href: "/profile/personal", icon: User, activePrefix: "/profile" },
  // { label: "My Shift",   href: "/logs/front-staff/sign-in-out", icon: Clock },
  // { label: "Daily Logs", href: "/logs/front-staff/eod-report",  icon: ClipboardList, activePrefix: "/logs" },
  // { label: "Training",   href: "/training",                     icon: GraduationCap },
  // { label: "My Forms",   href: "/hr/staff-paperwork/hr-forms",  icon: FileText },
]

// ─── Commented out — moved into Staff Maintenance landing page ────────────
// { label: "Stores",               href: "/stores/all",              icon: Store }
// { label: "Business Information", href: "/business/company-details", icon: Briefcase }
// { label: "Rota & Attendance",    href: "/rota",                    icon: Clock }
// { label: "Users & Access",       href: "/users/management",        icon: ShieldCheck }

interface SidebarProps {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (v: boolean) => void
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const { user, signOut } = useAuth()
  const pathname = usePathname()
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [role, setRole] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      setRole(localStorage.getItem("role") || localStorage.getItem("ranna_role"))
    }
  }, [user])

  useEffect(() => {
    const checkSupabaseSession = async () => {
      const supabase = createClient()
      const { data: { user: supabaseUser } } = await supabase.auth.getUser()
      if (supabaseUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("user_id", supabaseUser.id)
          .single()
        const roleMap: Record<string, string> = {
          "admin@ranna.co.uk": "admin",
          "manager@ranna.co.uk": "manager",
          "staff@ranna.co.uk": "staff",
        }
        const dbRole = profile?.role || roleMap[supabaseUser.email ?? ""] || "staff"
        const assignedRole = dbRole === "owner" ? "admin" : dbRole
        if (localStorage.getItem("ranna_role") !== assignedRole) {
          localStorage.setItem("ranna_role", assignedRole)
          localStorage.setItem("ranna_user", JSON.stringify({ email: supabaseUser.email, role: assignedRole }))
          localStorage.setItem("ranna_auth", JSON.stringify({ email: supabaseUser.email, role: assignedRole, name: supabaseUser.email?.split("@")[0] || "User" }))
          localStorage.setItem("role", assignedRole)
          setRole(assignedRole)
        }
      }
    }
    checkSupabaseSession()
  }, [user])

  const handleLogout = async () => {
    setIsSigningOut(true)
    try {
      await signOut()
    } catch {
      setIsSigningOut(false)
    }
  }

  const currentRole = user?.role || role || null

  const navItems =
    currentRole === "admin" ? NAV_ADMIN
    : currentRole === "manager" ? NAV_MANAGER
    : NAV_STAFF

  function isActive(item: NavItem): boolean {
    const check = item.activePrefix ?? item.href
    return pathname === check || pathname.startsWith(check + "/")
  }

  const roleColor: Record<string, string> = {
    admin:   "bg-emerald-500/20 text-emerald-200",
    manager: "bg-emerald-700/20 text-emerald-400",
    staff:   "bg-slate-500/20 text-slate-300",
  }

  const inner = (isMobile = false) => (
    <aside className={cn(
      "flex flex-col h-full bg-[#0f1117] text-white transition-all duration-300 border-r border-slate-800",
      isMobile ? "w-72" : collapsed ? "w-[3.75rem]" : "w-64",
    )}>

      {/* Logo */}
      <div className={cn(
        "flex items-center border-b border-slate-800 shrink-0",
        collapsed && !isMobile ? "p-3 justify-center" : "px-4 py-3 gap-3"
      )}>
        <div className="bg-primary rounded-lg p-1.5 shrink-0">
          <UtensilsCrossed className="h-[1.125rem] w-[1.125rem] text-white" />
        </div>
        {(!collapsed || isMobile) && (
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-white leading-tight">Ranna Admin</p>
            <p className="text-[0.6875rem] text-slate-500 leading-tight mt-0.5">Restaurant Group</p>
          </div>
        )}
        {isMobile ? (
          <Button variant="ghost" size="icon"
            className="text-slate-500 hover:text-white hover:bg-slate-800 h-7 w-7 ml-auto"
            onClick={() => setMobileOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="ghost" size="icon"
            className={cn("text-slate-500 hover:text-white hover:bg-slate-800 h-7 w-7", collapsed ? "" : "ml-auto")}
            onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        )}
      </div>

      {/* Nav — flat list, no nesting */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5
        [&::-webkit-scrollbar]:w-1
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-slate-700
        [&::-webkit-scrollbar-thumb]:rounded-full">
        {navItems.map((item) => {
          const active = isActive(item)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={isMobile ? () => setMobileOpen(false) : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[0.8125rem] font-medium transition-colors",
                active
                  ? "bg-primary/90 text-white"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white",
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-slate-500")} />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-slate-800 shrink-0">
        {(!collapsed || isMobile) ? (
          <div className="px-3 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex-1 min-w-0">
                <p className="text-[0.8125rem] font-semibold text-white truncate">{user?.name}</p>
                <span className={cn(
                  "inline-block text-[0.625rem] font-medium px-1.5 py-0.5 rounded-full capitalize mt-0.5",
                  roleColor[currentRole ?? "staff"] ?? roleColor.staff
                )}>
                  {currentRole}
                </span>
              </div>
              <Button
                variant="ghost" size="icon"
                className="h-7 w-7 text-slate-500 hover:text-white hover:bg-slate-800 shrink-0"
                onClick={() => setConfirmLogoutOpen(true)}
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-3 flex justify-center">
            <Button
              variant="ghost" size="icon"
              className="h-8 w-8 text-slate-500 hover:text-white hover:bg-slate-800"
              onClick={() => setConfirmLogoutOpen(true)}
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  )

  return (
    <>
      <div className="hidden md:flex h-full">{inner()}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full">{inner(true)}</div>
        </div>
      )}
      <ConfirmDialog
        open={confirmLogoutOpen}
        onOpenChange={setConfirmLogoutOpen}
        onConfirm={handleLogout}
        title="Confirm Logout"
        description="Are you sure you want to log out of Ranna Admin?"
        confirmLabel="Log Out"
        loadingLabel="Signing out..."
        isLoading={isSigningOut}
        destructive
      />
    </>
  )
}
