"use client"

import { useState, useEffect, createContext, useContext } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Scale, ShoppingCart, FolderOpen, Store,
  Users, GraduationCap, DollarSign, Megaphone, ChevronRight,
  ChevronLeft, Menu, UtensilsCrossed, LogOut, X, Shield,
  ClipboardCheck, ChefHat, Flame, AlertTriangle, FileText,
  BarChart3, Briefcase,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"

interface NavItem {
  label: string
  href?: string
  icon?: React.ElementType
  children?: NavItem[]
}

const NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Legal & Compliance",
    icon: Scale,
    children: [
      { label: "Company Information",        href: "/legal/company-information" },
      { label: "Food Business Registration", href: "/legal/food-business-registration" },
      { label: "Insurance",                  href: "/legal/insurance" },
      { label: "Waste & Carrier",            href: "/legal/waste-carrier" },
      { label: "Building H&S Certificates",  href: "/legal/building-hs-certificates" },
      { label: "Banking & EPOS",             href: "/legal/banking-epos" },
      { label: "Web & Copyright",            href: "/legal/web-copyright" },
      { label: "Third Party Orders",         href: "/legal/third-party-orders" },
      { label: "Suppliers & Vehicles",       href: "/legal/suppliers-vehicles" },
      { label: "Utilities",                  href: "/legal/utilities" },
      { label: "Licensing",                  href: "/legal/licensing" },
    ],
  },
  {
    label: "Stock Orders",
    icon: ShoppingCart,
    children: [
      { label: "Weekly Orders",      href: "/stock-orders?tab=Weekly" },
      { label: "Fortnightly Orders", href: "/stock-orders?tab=Fortnightly" },
      { label: "Quarterly Orders",   href: "/stock-orders?tab=Quarterly" },
      { label: "Annual Orders",      href: "/stock-orders?tab=Annual" },
    ],
  },
  {
    label: "Log Folder",
    icon: FolderOpen,
    children: [
      {
        label: "Compliance Logs",
        icon: Shield,
        children: [
          { label: "Visitor Logbook",               href: "/logs/compliance/visitor-logbook" },
          { label: "Fire Drill Log",                href: "/logs/compliance/fire-drill" },
          { label: "Alarm & Extinguisher",          href: "/logs/compliance/alarm-extinguisher" },
          { label: "Emergency Lighting",            href: "/logs/compliance/emergency-lighting" },
          { label: "Training Record",               href: "/logs/compliance/training-record" },
          { label: "Equipment Maintenance",         href: "/logs/compliance/equipment-maintenance" },
          { label: "Incident / Hazard / Complaint", href: "/logs/compliance/incident-hazard-complaint" },
        ],
      },
      {
        label: "Front Staff Logs",
        icon: ClipboardCheck,
        children: [
          { label: "Staff Sign In/Out",        href: "/logs/front-staff/sign-in-out" },
          { label: "EOD Report",               href: "/logs/front-staff/eod-report" },
          { label: "Driver Timesheets",        href: "/logs/front-staff/driver-timesheet" },
          { label: "Fridge / Freezer Temp",    href: "/logs/front-staff/fridge-temp" },
          { label: "SFBB Logs",                href: "/logs/front-staff/sfbb" },
          { label: "Cleaning (Front)",         href: "/logs/front-staff/cleaning" },
        ],
      },
      {
        label: "Kitchen Staff Logs",
        icon: ChefHat,
        children: [
          { label: "Delivery Checklist",       href: "/logs/kitchen/delivery-checklist" },
          { label: "Cooking & Cooling Temps",  href: "/logs/kitchen/cooking-cooling" },
          { label: "Cleaning (Kitchen)",       href: "/logs/kitchen/cleaning" },
          { label: "Laundry Log",              href: "/logs/kitchen/laundry" },
        ],
      },
    ],
  },
  {
    label: "Store Display",
    icon: Store,
    children: [
      { label: "Poster & Signage Checklist", href: "/store-display" },
    ],
  },
  {
    label: "Human Resources",
    icon: Users,
    children: [
      {
        label: "HR Policies",
        icon: FileText,
        children: [
          { label: "H&S Policies",            href: "/hr/policies?cat=hs" },
          { label: "Fire Safety & Evacuation", href: "/hr/policies?cat=fire" },
          { label: "Equality & Diversity",    href: "/hr/policies?cat=equality" },
          { label: "Staff Handbook",          href: "/hr/policies?cat=handbook" },
          { label: "Risk Assessments",        href: "/hr/policies?cat=risk" },
        ],
      },
      {
        label: "Staff Paperwork",
        icon: Briefcase,
        children: [
          { label: "Job Roles & Descriptions", href: "/hr/staff-paperwork/job-roles" },
          { label: "Onboarding",               href: "/hr/staff-paperwork/onboarding" },
          { label: "Staff Contracts",          href: "/hr/staff-paperwork/contracts" },
          { label: "HR Forms",                 href: "/hr/staff-paperwork/hr-forms" },
        ],
      },
    ],
  },
  { label: "Finance",   href: "/finance",   icon: BarChart3 },
  { label: "Marketing", href: "/marketing", icon: Megaphone },
  {
    label: "Training",
    icon: GraduationCap,
    children: [
      { label: "All Staff",          href: "/training?role=All+Staff" },
      { label: "Kitchen",            href: "/training?role=Kitchen" },
      { label: "Front of House",     href: "/training?role=Front" },
      { label: "Delivery Drivers",   href: "/training?role=Driver" },
      { label: "Management",         href: "/training?role=Manager" },
      { label: "Head Chefs",         href: "/training?role=Head+Chef" },
      { label: "External Certified", href: "/training?role=External" },
    ],
  },
]

// ── Accordion context ─────────────────────────────────────────────────────
// Tracks one open label per depth level so opening a sibling auto-closes
// the currently open one at the same depth.
interface AccordionCtx {
  isOpen: (depth: number, label: string) => boolean
  toggle: (depth: number, label: string) => void
}

const AccordionContext = createContext<AccordionCtx>({
  isOpen: () => false,
  toggle: () => {},
})

function isChildActive(item: NavItem, pathname: string): boolean {
  if (item.href) return pathname.startsWith(item.href.split("?")[0])
  return item.children?.some(c => isChildActive(c, pathname)) ?? false
}

// Walk the tree on mount to pre-open whichever ancestors contain the active route
function buildInitialOpenKeys(
  items: NavItem[],
  pathname: string,
  depth = 0,
  acc: Record<number, string> = {},
): Record<number, string> {
  for (const item of items) {
    if (item.children && item.children.some(c => isChildActive(c, pathname))) {
      acc[depth] = item.label
      buildInitialOpenKeys(item.children, pathname, depth + 1, acc)
      break
    }
  }
  return acc
}

// ── NavItemRow ────────────────────────────────────────────────────────────
function NavItemRow({
  item,
  depth = 0,
  collapsed,
  onClose,
}: {
  item: NavItem
  depth?: number
  collapsed: boolean
  onClose?: () => void
}) {
  const pathname = usePathname()
  const { isOpen, toggle } = useContext(AccordionContext)

  const active = item.href ? pathname.startsWith(item.href.split("?")[0]) : false
  const anyChildActive = isChildActive(item, pathname)
  const hasChildren = !!item.children?.length
  const open = isOpen(depth, item.label)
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
          onClick={() => toggle(depth, item.label)}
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
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  // Leaf link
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

  // One open label per depth — accordion behaviour across all levels.
  // Syncs with pathname so navigating to an unrelated page closes open sections.
  const [openKeys, setOpenKeys] = useState<Record<number, string>>(
    () => buildInitialOpenKeys(NAV, pathname)
  )

  useEffect(() => {
    setOpenKeys(buildInitialOpenKeys(NAV, pathname))
  }, [pathname])

  const accordion: AccordionCtx = {
    isOpen: (depth, label) => openKeys[depth] === label,
    toggle: (depth, label) => {
      setOpenKeys(prev => {
        const alreadyOpen = prev[depth] === label
        // Keep depths shallower than this level; clear this depth and below
        const next: Record<number, string> = {}
        for (const [d, l] of Object.entries(prev)) {
          if (Number(d) < depth) next[Number(d)] = l
        }
        if (!alreadyOpen) next[depth] = label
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
          {NAV.map((item) => {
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
              <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-primary">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[0.8125rem] font-semibold text-white truncate">{user?.name}</p>
                <span className={cn(
                  "inline-block text-[0.625rem] font-medium px-1.5 py-0.5 rounded-full capitalize mt-0.5",
                  roleColor[user?.role ?? "staff"] ?? roleColor.staff
                )}>
                  {user?.role}
                </span>
              </div>
              <Button
                variant="ghost" size="icon"
                className="h-7 w-7 text-slate-500 hover:text-white hover:bg-slate-800 shrink-0"
                onClick={signOut}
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
              onClick={signOut}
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
    </>
  )
}
