"use client"

import { useState, useEffect, createContext, useContext, useMemo } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
  LayoutDashboard, Scale, ShoppingCart, FolderOpen, Store,
  Users, GraduationCap, DollarSign, Megaphone, ChevronRight,
  ChevronLeft, Menu, UtensilsCrossed, LogOut, X, Shield,
  ClipboardCheck, ChefHat, Flame, AlertTriangle, FileText,
  BarChart3, Briefcase, Lock, Clock, ClipboardList, User,
  ShieldCheck, Bell,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"

interface NavItem {
  label: string
  href?: string
  icon?: React.ElementType
  children?: NavItem[]
  isComingSoon?: boolean
  exact?: boolean
}

const NAV_STAFF: NavItem[] = [
  {
    label: "My Shift",
    icon: Clock,
    children: [
      { label: "Sign In / Sign Out", href: "/logs/front-staff/sign-in-out" },
      { label: "My Rota", href: "/logs/front-staff/staff-rota" },
    ]
  },
  {
    label: "Daily Logs",
    icon: ClipboardList,
    children: [
      { label: "Opening Checklist", href: "/logs/opening-checklist", isComingSoon: true },
      { label: "Closing Checklist", href: "/logs/closing-checklist", isComingSoon: true },
      { label: "End of Day Report (EOD)", href: "/logs/front-staff/eod-report" },
      { label: "Fridge & Freezer Temp Log", href: "/logs/front-staff/fridge-temp" },
      { label: "Cooking Temp Log", href: "/logs/kitchen/cooking-temp-check-log" },
      { label: "Cooling Temp Log", href: "/logs/kitchen/cooling-method-temp-log" },
      { label: "Daily Cleaning Checklist", href: "/logs/front-staff/cleaning" },
      { label: "Weekly Cleaning Checklist", href: "/logs/weekly-cleaning", isComingSoon: true },
      { label: "Deep Clean Log", href: "/logs/deep-clean", isComingSoon: true },
      { label: "Delivery Checklist", href: "/logs/kitchen/delivery-temperature-log" },
      { label: "Laundry Log", href: "/logs/kitchen/laundry-log" },
      { label: "Driver Timesheet", href: "/logs/front-staff/driver-timesheet" },
    ]
  },
  {
    label: "Training",
    icon: GraduationCap,
    children: [
      { label: "My Training Modules", href: "/training", exact: true },
      { label: "Training Acknowledgement", href: "/training/acknowledgement" },
    ]
  },
  {
    label: "My Forms",
    icon: FileText,
    children: [
      { label: "Staff Forms (holiday, absence, shift swap, expense)", href: "/hr/staff-paperwork/hr-forms" },
    ]
  },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "My Profile", href: "/profile", icon: User, isComingSoon: true },
]

const NAV_MANAGER: NavItem[] = [
  { label: "My Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "My Store",
    icon: Store,
    children: [
      { label: "Live Staff Attendance", href: "/store/live-attendance", isComingSoon: true },
      { label: "Today's Checklists", href: "/store/todays-checklists", isComingSoon: true },
      { label: "Daily Log Summary", href: "/store/daily-log-summary", isComingSoon: true },
      { label: "EOD Reports", href: "/logs/front-staff/eod-report" },
      { label: "Visitor Logbook", href: "/logs/compliance/visitor-logbook" },
    ]
  },
  {
    label: "Rota & Attendance",
    icon: Clock,
    children: [
      { label: "Weekly Rota", href: "/rota/weekly", isComingSoon: true },
      { label: "Sign In/Out History", href: "/rota/history", isComingSoon: true },
      { label: "Timesheet Overview", href: "/logs/front-staff/salary-timesheet" },
    ]
  },
  {
    label: "Compliance",
    icon: Shield,
    children: [
      { label: "Compliance Calendar", href: "/compliance" },
      { label: "Fire Extinguisher Check", href: "/logs/compliance/alarm-extinguisher" },
      { label: "Alarm & Smoke Log", href: "/compliance/alarm-smoke", isComingSoon: true },
      { label: "Emergency Lighting Log", href: "/logs/compliance/emergency-lighting" },
      { label: "Accident & Incident Report", href: "/logs/compliance/incident" },
      { label: "Hazard Reporting Log", href: "/logs/compliance/hazard" },
      { label: "Equipment Maintenance Log", href: "/logs/compliance/equipment-maintenance" },
      { label: "Inventory Check", href: "/compliance/inventory", isComingSoon: true },
    ]
  },
  {
    label: "Stock & Orders",
    icon: ShoppingCart,
    children: [
      { label: "Place New Order", href: "/stock-orders" },
      { label: "Active Orders", href: "/orders" },
      { label: "Confirm Deliveries", href: "/stock/confirm-deliveries", isComingSoon: true },
      { label: "Order History", href: "/stock/order-history", isComingSoon: true },
    ]
  },
  {
    label: "Customer & Feedback",
    icon: Megaphone,
    children: [
      { label: "Complaint Log", href: "/logs/compliance/complaint" },
      { label: "Complaint History", href: "/feedback/complaint-history", isComingSoon: true },
    ]
  },
  {
    label: "Staff Management",
    icon: Users,
    children: [
      { label: "Staff List", href: "/hr/staff-paperwork" },
      { label: "Forms Inbox", href: "/staff/forms-inbox", isComingSoon: true },
      { label: "Training Tracker", href: "/training", exact: true },
      { label: "Assign Training", href: "/staff/assign-training", isComingSoon: true },
    ]
  },
  {
    label: "Documents",
    icon: FolderOpen,
    children: [
      { label: "My Store Documents", href: "/documents" },
      { label: "Certificate Status", href: "/documents/certificate-status", isComingSoon: true },
    ]
  },
  {
    label: "Reports",
    icon: BarChart3,
    children: [
      { label: "Daily Log Summary", href: "/reports/daily-log-summary", isComingSoon: true },
      { label: "Weekly Compliance Report", href: "/reports/weekly-compliance", isComingSoon: true },
      { label: "Attendance Report", href: "/reports/attendance", isComingSoon: true },
      { label: "EOD Report History", href: "/reports/eod-history", isComingSoon: true },
    ]
  },
  {
    label: "My Profile",
    icon: User,
    children: [
      { label: "My Attendance", href: "/profile/attendance", isComingSoon: true },
      { label: "My Rota", href: "/profile/rota", isComingSoon: true },
      { label: "My Forms", href: "/profile/forms", isComingSoon: true },
      { label: "My Training", href: "/profile/training", isComingSoon: true },
    ]
  }
]

const NAV_ADMIN: NavItem[] = [
  { label: "My Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Stores",
    icon: Store,
    children: [
      { label: "All Store List", href: "/stores/all" },
      { label: "Manage Store Configuration", href: "/stores/manage" },
      { label: "New Store Onboarding Checklist", href: "/stores/onboarding" },
    ]
  },
  {
    label: "Document Vault",
    icon: FolderOpen,
    children: [
      { label: "Upload Documents", href: "/documents", exact: true },
      { label: "Expiry Tracker", href: "/documents/expiry-tracker" },
      { label: "Documents by Store", href: "/documents/by-store" },
      { label: "Documents by Category", href: "/documents/by-category" },
    ]
  },
  {
    label: "Business Information",
    icon: Briefcase,
    children: [
      { label: "Company Details", href: "/business/company-details" },
      { label: "Lease & Property", href: "/business/lease-property" },
      { label: "Banking & EPOS", href: "/business/banking-epos" },
      { label: "Third Party Platforms", href: "/business/third-party" },
      { label: "Supplier Directory", href: "/business/suppliers" },
      { label: "Vehicle Management", href: "/business/vehicles" },
      { label: "Utilities", href: "/business/utilities" },
      { label: "Accountant Details", href: "/business/accountant" },
      { label: "Legal Representation", href: "/business/legal-rep" },
      { label: "Licensing", href: "/business/licensing" },
      { label: "Website & Digital", href: "/business/website-digital" },
      { label: "Maintenance Contractors", href: "/business/maintenance" },
    ]
  },
  {
    label: "Compliance",
    icon: Shield,
    children: [
      { label: "Compliance Calendar", href: "/compliance/calendar" },
      { label: "Annual Policy Review", href: "/compliance/annual-policy" },
      { label: "Fire Drill Log", href: "/compliance/fire-drills" },
      { label: "Cross-Store Status", href: "/compliance/cross-store" },
      { label: "Certificate Renewal Tracker", href: "/compliance/renewal-tracker" },
    ]
  },
  {
    label: "HR & People",
    icon: Users,
    children: [
      { label: "Staff Records", href: "/hr/staff-paperwork" },
      { label: "Recruitment", href: "/hr/recruitment", isComingSoon: true },
      { label: "Onboarding Tracker", href: "/hr/staff-paperwork/onboarding" },
      { label: "HR Policy Library", href: "/hr/policies" },
      { label: "Risk Assessment Library", href: "/hr/policies?cat=risk" },
      { label: "Disciplinary & HR Cases", href: "/hr/disciplinary", isComingSoon: true },
      { label: "Certified Training Tracker", href: "/hr/certified-training", isComingSoon: true },
    ]
  },
  {
    label: "Rota & Attendance",
    icon: Clock,
    children: [
      { label: "All Stores Attendance", href: "/rota/all-stores", isComingSoon: true },
      { label: "Cross-Store Timesheets", href: "/rota/cross-store", isComingSoon: true },
      { label: "Absence Patterns", href: "/rota/absence-patterns", isComingSoon: true },
    ]
  },
  {
    label: "Stock & Orders",
    icon: ShoppingCart,
    children: [
      { label: "All Active Orders", href: "/orders" },
      { label: "Order History by Store", href: "/stock-orders" },
      { label: "Supplier Patterns", href: "/stock/supplier-patterns", isComingSoon: true },
    ]
  },
  {
    label: "Finance",
    icon: DollarSign,
    children: [
      { label: "Finance Dashboard", href: "/finance" },
      { label: "Payroll Overview", href: "/finance/payroll", isComingSoon: true },
      { label: "Expense Management", href: "/finance/expense", isComingSoon: true },
      { label: "Financial Reports", href: "/finance/reports", isComingSoon: true },
    ]
  },
  {
    label: "Marketing",
    icon: Megaphone,
    children: [
      { label: "Materials Library", href: "/marketing" },
      { label: "Promotions Management", href: "/marketing/promotions", isComingSoon: true },
      { label: "Letterheads & Pamphlets", href: "/marketing/letterheads", isComingSoon: true },
    ]
  },
  {
    label: "Training",
    icon: GraduationCap,
    children: [
      { label: "Training Completion (All Stores)", href: "/training", exact: true },
      { label: "Certified Training Expiry", href: "/training/certified-expiry" },
      { label: "Assign Training", href: "/training/assign" },
    ]
  },
  {
    label: "Users & Access",
    icon: ShieldCheck,
    children: [
      { label: "User Management", href: "/users/management", isComingSoon: true },
      { label: "Role Configuration", href: "/users/roles", isComingSoon: true },
      { label: "Access Level Control", href: "/users/access", isComingSoon: true },
      { label: "Store Assignment", href: "/users/store-assignment", isComingSoon: true },
    ]
  },
  {
    label: "Reports",
    icon: BarChart3,
    children: [
      { label: "Compliance Report", href: "/reports/compliance", isComingSoon: true },
      { label: "Attendance Report", href: "/reports/attendance", isComingSoon: true },
      { label: "Training Completion Report", href: "/reports/training", isComingSoon: true },
      { label: "Document Expiry Report", href: "/reports/doc-expiry", isComingSoon: true },
      { label: "Financial Summary", href: "/reports/financial-summary", isComingSoon: true },
      { label: "Order & Stock Report", href: "/reports/order-stock", isComingSoon: true },
    ]
  },
  {
    label: "My Profile",
    icon: User,
    children: [
      { label: "Personal Details", href: "/profile/personal" },
      { label: "Login & Security", href: "/profile/security" },
      { label: "Notification Preferences", href: "/profile/notifications" },
    ]
  }
]

// ── Accordion context ─────────────────────────────────────────────────────
// Uses path strings (e.g. "Legal & Compliance/Waste & Carrier") so any item
// at any depth can be independently open. Clicking a parent auto-opens all
// descendant groups in one click.
interface AccordionCtx {
  isOpen: (path: string) => boolean
  toggle: (path: string, item: NavItem) => void
}

const AccordionContext = createContext<AccordionCtx>({
  isOpen: () => false,
  toggle: () => {},
})

function isChildActive(item: NavItem, pathname: string): boolean {
  if (item.href) {
    const baseHref = item.href.split("?")[0]
    return item.exact 
      ? pathname === baseHref
      : (pathname === baseHref || pathname.startsWith(`${baseHref}/`))
  }
  return item.children?.some(c => isChildActive(c, pathname)) ?? false
}

// Collect all descendant group paths so they can be auto-opened with the parent
function collectGroupPaths(item: NavItem, itemPath: string): string[] {
  const paths: string[] = []
  for (const child of item.children ?? []) {
    if (child.children?.length) {
      const childPath = `${itemPath}/${child.label}`
      paths.push(childPath, ...collectGroupPaths(child, childPath))
    }
  }
  return paths
}

// Walk the nav tree and open all ancestors + descendants of the active route
function buildInitialOpenPaths(
  items: NavItem[],
  pathname: string,
  prefix = "",
): Set<string> {
  const result = new Set<string>()
  for (const item of items) {
    if (!item.children) continue
    const path = prefix ? `${prefix}/${item.label}` : item.label
    if (item.children.some(c => isChildActive(c, pathname))) {
      result.add(path)
      // Auto-open descendant groups
      for (const dp of collectGroupPaths(item, path)) result.add(dp)
      // Recurse to also open the matched child group
      for (const cp of buildInitialOpenPaths(item.children, pathname, path)) result.add(cp)
    }
  }
  return result
}

// ── NavItemRow ────────────────────────────────────────────────────────────
function NavItemRow({
  item,
  depth = 0,
  collapsed,
  onClose,
  parentPath = "",
  role,
}: {
  item: NavItem
  depth?: number
  collapsed: boolean
  onClose?: () => void
  parentPath?: string
  role: string | null
}) {
  const pathname = usePathname()
  const { isOpen, toggle } = useContext(AccordionContext)

  const path = parentPath ? `${parentPath}/${item.label}` : item.label
  const baseHref = item.href?.split("?")[0]
  const active = baseHref
    ? item.exact
      ? pathname === baseHref
      : (pathname === baseHref || pathname.startsWith(`${baseHref}/`))
    : false
  const anyChildActive = isChildActive(item, pathname)
  const hasChildren = !!item.children?.length
  const open = isOpen(path)
  const Icon = item.icon

  const pl = collapsed
    ? "px-2"
    : depth === 0
    ? "px-3"
    : depth === 1
    ? "pl-[2.25rem] pr-3"
    : "pl-[3rem] pr-3"

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => toggle(path, item)}
          title={collapsed ? item.label : undefined}
          className={cn(
            "w-full flex items-center gap-2.5 py-2 rounded-lg text-[0.8125rem] font-medium transition-all duration-150 group",
            pl,
            anyChildActive && !open
              ? "text-white bg-slate-800/80"
              : open
              ? "text-white"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60",
          )}
        >
          {Icon && depth === 0 && (
            <Icon className={cn("h-4 w-4 shrink-0 transition-colors",
              anyChildActive || open ? "text-emerald-300" : "text-slate-500 group-hover:text-slate-300"
            )} />
          )}
          {!Icon && depth === 0 && <span className="w-4 shrink-0" />}
          {depth === 1 && (
            <span className={cn("h-4 w-px shrink-0 -ml-1 rounded-full",
              anyChildActive || open ? "bg-emerald-500/50" : "bg-slate-700"
            )} />
          )}
          {!collapsed && (
            <span className="flex-1 text-left truncate">{item.label}</span>
          )}
          {!collapsed && (
            <ChevronRight className={cn(
              "h-3.5 w-3.5 shrink-0 transition-transform duration-200",
              open ? "rotate-90 text-slate-300" : "text-slate-600"
            )} />
          )}
        </button>

        {open && !collapsed && (
          <div className="mt-0.5 space-y-0.5">
            {item.children!.map(child => (
              <NavItemRow
                key={child.label}
                item={child}
                depth={depth + 1}
                collapsed={collapsed}
                onClose={onClose}
                parentPath={path}
                role={role}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  // Leaf link
  const isComingSoon = item.isComingSoon && role !== "admin"

  if (isComingSoon) {
    return (
      <div
        title={collapsed ? `${item.label} (Coming Soon)` : undefined}
        className={cn(
          "flex items-center gap-2.5 py-[0.4375rem] rounded-lg text-[0.8125rem] font-medium transition-all duration-150 text-slate-600 cursor-not-allowed",
          pl
        )}
      >
        {Icon && depth === 0 && (
          <Icon className="h-4 w-4 shrink-0 text-slate-700" />
        )}
        {depth === 1 && !collapsed && (
          <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-slate-800" />
        )}
        {depth === 2 && !collapsed && (
          <span className="h-1 w-1 rounded-full shrink-0 bg-slate-800" />
        )}
        {!collapsed && <span className="truncate flex-1 text-left text-slate-500">{item.label}</span>}
        {!collapsed && (
          <Lock className="h-3 w-3 text-slate-600 shrink-0 ml-auto" />
        )}
        {collapsed && depth === 0 && Icon && (
          <div className="relative">
            <Icon className="h-4 w-4 text-slate-700" />
            <Lock className="h-2 w-2 text-slate-600 absolute -bottom-0.5 -right-0.5 bg-[#0f1117] rounded-full" />
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      href={item.href!}
      onClick={onClose}
      title={collapsed ? item.label : undefined}
      className={cn(
        "flex items-center gap-2.5 py-[0.4375rem] rounded-lg text-[0.8125rem] transition-all duration-150 group",
        pl,
        active
          ? "bg-white/10 text-white font-semibold border border-white/12"
          : "text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium",
      )}
    >
      {Icon && depth === 0 && (
        <Icon className={cn("h-4 w-4 shrink-0",
          active ? "text-emerald-300" : "text-slate-500 group-hover:text-slate-300"
        )} />
      )}
      {depth === 1 && !collapsed && (
        <span className={cn("h-1.5 w-1.5 rounded-full shrink-0",
          active ? "bg-emerald-400" : "bg-slate-600"
        )} />
      )}
      {depth === 2 && !collapsed && (
        <span className={cn("h-1 w-1 rounded-full shrink-0",
          active ? "bg-emerald-400/75" : "bg-slate-700"
        )} />
      )}
      {!collapsed && <span className="truncate">{item.label}</span>}
      {collapsed && depth === 0 && Icon && (
        <Icon className={cn("h-4 w-4", active ? "text-emerald-300" : "text-slate-400")} />
      )}
    </Link>
  )
}

// ── Sidebar ───────────────────────────────────────────────────────────────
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
  const router = useRouter()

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
        const { data: profile } = await supabase.from('profiles').select('role').eq('user_id', supabaseUser.id).single()
        const roleMap: Record<string, string> = {
          'admin@ranna.co.uk': 'admin',
          'manager@ranna.co.uk': 'manager',
          'staff@ranna.co.uk': 'staff',
        }
        const dbRole = profile?.role || roleMap[supabaseUser.email ?? ''] || 'staff'
        const assignedRole = dbRole === 'owner' ? 'admin' : dbRole
        const currentRoleInStorage = localStorage.getItem('ranna_role')
        if (currentRoleInStorage !== assignedRole) {
          localStorage.setItem('ranna_role', assignedRole)
          localStorage.setItem('ranna_user', JSON.stringify({ email: supabaseUser.email, role: assignedRole }))
          localStorage.setItem('ranna_auth', JSON.stringify({ email: supabaseUser.email, role: assignedRole, name: supabaseUser.email?.split('@')[0] || 'User' }))
          localStorage.setItem('role', assignedRole)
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

  // Set rendering flag for auth proxy
  if (typeof window !== "undefined") {
    (window as any).__isSidebarRendering = true
  }

  const navItems = useMemo(() => {
    if (currentRole === "admin") return NAV_ADMIN
    if (currentRole === "manager") return NAV_MANAGER
    return NAV_STAFF
  }, [currentRole])

  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set())

  useEffect(() => {
    setOpenKeys(buildInitialOpenPaths(navItems, pathname))
  }, [pathname, navItems])

  // Reset rendering flag on layout effect
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).__isSidebarRendering = false
    }
  })

  const accordion: AccordionCtx = {
    isOpen: (path) => openKeys.has(path),
    toggle: (path, item) => {
      setOpenKeys(prev => {
        const next = new Set(prev)
        if (next.has(path)) {
          // Close: remove this path and all descendants
          for (const key of [...next]) {
            if (key === path || key.startsWith(path + "/")) next.delete(key)
          }
        } else {
          // Close other top-level modules if this is a top-level module
          if (!path.includes("/")) {
            next.clear()
          }
          // Open: add this path + auto-open all descendant groups
          next.add(path)
          for (const dp of collectGroupPaths(item, path)) next.add(dp)
        }
        return next
      })
    },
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
            className={cn(
              "text-slate-500 hover:text-white hover:bg-slate-800 h-7 w-7",
              collapsed ? "" : "ml-auto"
            )}
            onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        )}
      </div>

      {/* Nav */}
      <AccordionContext.Provider value={accordion}>
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5
          [&::-webkit-scrollbar]:w-1
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-slate-700
          [&::-webkit-scrollbar-thumb]:rounded-full">
          {navItems
            .filter((item) => {
              if (item.label === "Finance" && currentRole !== "admin") {
                return false
              }
              return true
            })
            .map((item) => {
              const showDivider = item.label === "Finance"
              return (
                <div key={item.label}>
                  {showDivider && (
                    <div className={cn("border-t border-slate-800 my-2", collapsed && !isMobile && "mx-1")} />
                  )}
                  <NavItemRow
                    item={item}
                    collapsed={!isMobile && collapsed}
                    onClose={isMobile ? () => setMobileOpen(false) : undefined}
                    role={currentRole}
                  />
                </div>
              )
            })}
        </nav>
      </AccordionContext.Provider>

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
