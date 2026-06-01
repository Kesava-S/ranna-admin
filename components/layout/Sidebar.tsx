"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, FileText, ShoppingCart, ClipboardList, Store,
  Users, GraduationCap, DollarSign, Megaphone, ChevronRight,
  ChevronLeft, Menu, UtensilsCrossed, LogOut, X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"

interface NavItem {
  label: string
  href?: string
  children?: NavItem[]
}

const NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  {
    label: "A — Legal & Compliance",
    children: [
      { label: "Company Information",        href: "/legal/company-information" },
      { label: "Food Business Registration", href: "/legal/food-business-registration" },
      { label: "Insurance",                  href: "/legal/insurance" },
      { label: "Waste & Carrier",            href: "/legal/waste-carrier" },
      { label: "Building H&S Certificates", href: "/legal/building-hs-certificates" },
      { label: "Banking & EPOS",             href: "/legal/banking-epos" },
      { label: "Web & Copyright",            href: "/legal/web-copyright" },
      { label: "Third Party Orders",         href: "/legal/third-party-orders" },
      { label: "Suppliers & Vehicles",       href: "/legal/suppliers-vehicles" },
      { label: "Utilities",                  href: "/legal/utilities" },
      { label: "Licensing",                  href: "/legal/licensing" },
    ],
  },
  {
    label: "B — Stock Orders",
    children: [
      { label: "Weekly Orders",       href: "/stock-orders?tab=Weekly" },
      { label: "Fortnightly Orders",  href: "/stock-orders?tab=Fortnightly" },
      { label: "Quarterly Orders",    href: "/stock-orders?tab=Quarterly" },
      { label: "Annual Orders",       href: "/stock-orders?tab=Annual" },
    ],
  },
  {
    label: "C — Log Folder",
    children: [
      {
        label: "C.A Compliance Logs",
        children: [
          { label: "Visitor Logbook",              href: "/logs/compliance/visitor-logbook" },
          { label: "Fire Drill Log",               href: "/logs/compliance/fire-drill" },
          { label: "Alarm & Extinguisher Logs",    href: "/logs/compliance/alarm-extinguisher" },
          { label: "Emergency Lighting Log",       href: "/logs/compliance/emergency-lighting" },
          { label: "Training Record Log",          href: "/logs/compliance/training-record" },
          { label: "Equipment Maintenance Log",    href: "/logs/compliance/equipment-maintenance" },
          { label: "Incident / Hazard / Complaint",href: "/logs/compliance/incident-hazard-complaint" },
        ],
      },
      {
        label: "C.B Front Staff Logs",
        children: [
          { label: "Staff Rota & Sign In/Out",    href: "/logs/front-staff/sign-in-out" },
          { label: "EOD Report",                  href: "/logs/front-staff/eod-report" },
          { label: "Driver & Salary Timesheets",  href: "/logs/front-staff/driver-timesheet" },
          { label: "Fridge / Freezer Temp Log",   href: "/logs/front-staff/fridge-temp" },
          { label: "SFBB Logs",                   href: "/logs/front-staff/sfbb" },
          { label: "Cleaning Logs (Front)",        href: "/logs/front-staff/cleaning" },
        ],
      },
      {
        label: "C.C Kitchen Staff Logs",
        children: [
          { label: "Delivery Checklist",           href: "/logs/kitchen/delivery-checklist" },
          { label: "Cooking & Cooling Temp Logs",  href: "/logs/kitchen/cooking-cooling" },
          { label: "Cleaning Logs (Kitchen)",       href: "/logs/kitchen/cleaning" },
          { label: "Laundry Log",                  href: "/logs/kitchen/laundry" },
        ],
      },
    ],
  },
  {
    label: "D — Store Display",
    children: [
      { label: "Poster & Signage Checklist", href: "/store-display" },
    ],
  },
  {
    label: "E — HR",
    children: [
      {
        label: "E.a HR Policies",
        children: [
          { label: "H&S Policies",            href: "/hr/policies?cat=hs" },
          { label: "Fire Safety & Evacuation",href: "/hr/policies?cat=fire" },
          { label: "Equality & Diversity",    href: "/hr/policies?cat=equality" },
          { label: "Staff Handbook",          href: "/hr/policies?cat=handbook" },
          { label: "Risk Assessments",        href: "/hr/policies?cat=risk" },
        ],
      },
      {
        label: "E.b Staff Paperwork",
        children: [
          { label: "Job Roles & Descriptions", href: "/hr/staff-paperwork/job-roles" },
          { label: "Onboarding",               href: "/hr/staff-paperwork/onboarding" },
          { label: "Staff Contracts",          href: "/hr/staff-paperwork/contracts" },
          { label: "HR Forms (49 forms)",      href: "/hr/staff-paperwork/hr-forms" },
        ],
      },
    ],
  },
  { label: "F — Finance",   href: "/finance" },
  { label: "G — Marketing", href: "/marketing" },
  {
    label: "H — Training",
    children: [
      { label: "All Staff Training",          href: "/training?role=All+Staff" },
      { label: "Kitchen Training",            href: "/training?role=Kitchen" },
      { label: "Front of House Training",     href: "/training?role=Front" },
      { label: "Delivery Driver Training",    href: "/training?role=Driver" },
      { label: "Manager Training",            href: "/training?role=Manager" },
      { label: "Head Chef Training",          href: "/training?role=Head+Chef" },
      { label: "External Certified Training", href: "/training?role=External" },
    ],
  },
]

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
  const [open, setOpen] = useState(() => {
    if (!item.children) return false
    return item.children.some(child =>
      child.href ? pathname.startsWith(child.href.split("?")[0]) :
      child.children?.some(gc => gc.href && pathname.startsWith(gc.href.split("?")[0]))
    )
  })

  const isActive = item.href ? pathname.startsWith(item.href.split("?")[0]) : false
  const hasChildren = !!item.children?.length
  const paddingLeft = collapsed ? "px-3" : depth === 0 ? "px-3" : depth === 1 ? "pl-6 pr-3" : "pl-9 pr-3"

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setOpen(o => !o)}
          className={cn(
            "w-full flex items-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors",
            paddingLeft,
            open ? "text-white" : "text-slate-300 hover:text-white hover:bg-slate-800",
          )}
          title={collapsed ? item.label : undefined}
        >
          {depth === 0 && <span className="shrink-0 text-xs font-bold text-slate-500 w-4">{item.label.charAt(0)}</span>}
          {!collapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
          {!collapsed && (
            <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 transition-transform text-slate-500", open && "rotate-90")} />
          )}
        </button>
        {open && !collapsed && (
          <div className="mt-0.5 space-y-0.5">
            {item.children!.map(child => (
              <NavItemRow key={child.label} item={child} depth={depth + 1} collapsed={collapsed} onClose={onClose} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      href={item.href!}
      onClick={onClose}
      className={cn(
        "flex items-center gap-2 py-2 rounded-lg text-sm transition-colors",
        paddingLeft,
        isActive
          ? "bg-primary text-white font-semibold"
          : "text-slate-300 hover:bg-slate-800 hover:text-white font-medium",
      )}
      title={collapsed ? item.label : undefined}
    >
      {!collapsed && <span className="truncate">{item.label}</span>}
      {collapsed && depth === 0 && <span className="text-xs font-bold">{item.label.charAt(0)}</span>}
    </Link>
  )
}

interface SidebarProps {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (v: boolean) => void
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const { user, signOut } = useAuth()

  const inner = (isMobile = false) => (
    <aside className={cn(
      "flex flex-col h-full bg-slate-900 text-white transition-all duration-300",
      isMobile ? "w-72" : collapsed ? "w-16" : "w-64",
    )}>
      <div className="flex items-center gap-2 p-4 border-b border-slate-700 shrink-0">
        <div className="bg-primary rounded-lg p-1.5 shrink-0">
          <UtensilsCrossed className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 overflow-hidden">
            <p className="font-bold text-sm leading-tight">Ranna Admin</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
          </div>
        )}
        {isMobile ? (
          <Button variant="ghost" size="icon" className="ml-auto text-slate-400 hover:text-white h-7 w-7"
            onClick={() => setMobileOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="ml-auto text-slate-400 hover:text-white hover:bg-slate-800 h-7 w-7 shrink-0"
            onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {NAV.map(item => (
          <NavItemRow key={item.label} item={item} collapsed={!isMobile && collapsed}
            onClose={isMobile ? () => setMobileOpen(false) : undefined} />
        ))}
      </nav>

      <div className="border-t border-slate-700 p-3 shrink-0">
        {(!collapsed || isMobile) && (
          <div className="mb-2 px-2">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate capitalize">{user?.role}{user?.branch ? ` · ${user.branch}` : ""}</p>
          </div>
        )}
        <Button
          variant="ghost"
          size={collapsed && !isMobile ? "icon" : "sm"}
          className="w-full text-slate-400 hover:text-white hover:bg-slate-800 justify-start"
          onClick={signOut}
          title={collapsed && !isMobile ? "Sign Out" : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span className="ml-2">Sign Out</span>}
        </Button>
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:flex h-full">{inner()}</div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full">{inner(true)}</div>
        </div>
      )}
    </>
  )
}
