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
      { label: "Company Information", href: "/legal/company-information" },
      {
        label: "Food Business Registration",
        children: [
          { label: "Inspection Report", href: "/legal/inspection-report" },
          { label: "SFBB",              href: "/legal/sfbb" },
          { label: "Allergy Document",  href: "/legal/allergy-document" },
        ],
      },
      { label: "Insurance", href: "/legal/insurance" },
      {
        label: "Waste & Carrier",
        children: [
          { label: "Carrier Licence (General Contract)",   href: "/legal/waste-carrier-licence" },
          { label: "Waste Transfer Note (General/Yearly)", href: "/legal/waste-transfer-general" },
          { label: "Waste Transfer Note (Oil)",            href: "/legal/waste-transfer-oil" },
          { label: "Cooking Oil Waste Carrier Licence",    href: "/legal/cooking-oil-waste" },
        ],
      },
      {
        label: "Building H&S Certificate",
        children: [
          { label: "Extraction & Cleaning Contract", href: "/legal/extraction-cleaning" },
          { label: "Gas Safety Certificate",         href: "/legal/gas-safety" },
          { label: "Boiler Servicing",               href: "/legal/boiler-servicing" },
          { label: "Electrical Safety Certificate",  href: "/legal/electrical-safety" },
          { label: "Fire Extinguisher Certificate",  href: "/legal/fire-extinguisher-cert" },
          { label: "PAT Test",                       href: "/legal/pat-test" },
          { label: "Fire Panel & Alarm",             href: "/legal/fire-panel" },
          { label: "Emergency Light Test",           href: "/legal/emergency-light" },
          { label: "Pest Control",                   href: "/legal/pest-control" },
        ],
      },
      {
        label: "Banking & EPOS",
        children: [
          { label: "Banking Details",      href: "/legal/banking-details" },
          { label: "Card Machine Details", href: "/legal/card-machine" },
          { label: "EPOS Information",     href: "/legal/epos-information" },
        ],
      },
      {
        label: "Website",
        children: [
          { label: "Web Hosting Information",  href: "/legal/web-hosting" },
          { label: "Customer & Staff Website", href: "/legal/customer-staff-website" },
        ],
      },
      { label: "Copyright", href: "/legal/copyright" },
      {
        label: "Third Party Orders",
        children: [
          { label: "Uber",        href: "/legal/third-party-uber" },
          { label: "Just Eat",    href: "/legal/third-party-just-eat" },
          { label: "Deliveroo",   href: "/legal/third-party-deliveroo" },
          { label: "Chef Online", href: "/legal/third-party-chef-online" },
        ],
      },
      { label: "Accountant Details", href: "/legal/accountant-details" },
      { label: "Supplier Details",   href: "/legal/supplier-details" },
      { label: "Vehicles",           href: "/legal/vehicles" },
      {
        label: "Maintenance",
        children: [
          { label: "Maintenance Contractor", href: "/legal/maintenance-contractor" },
          { label: "CCTV",                   href: "/legal/cctv" },
        ],
      },
      {
        label: "Utilities",
        children: [
          { label: "Gas",            href: "/legal/utilities-gas" },
          { label: "Electricity",    href: "/legal/utilities-electricity" },
          { label: "Water",          href: "/legal/utilities-water" },
          { label: "Telephone",      href: "/legal/utilities-telephone" },
          { label: "Internet",       href: "/legal/utilities-internet" },
          { label: "Mobile",         href: "/legal/utilities-mobile" },
          { label: "Other (eg Sky)", href: "/legal/utilities-other" },
        ],
      },
      { label: "Licensing", href: "/legal/licensing" },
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
          { label: "Visitor Logbook",      href: "/logs/compliance/visitor-logbook" },
          { label: "Fire Drill Log",        href: "/logs/compliance/fire-drill" },
          { label: "Fire Extinguisher",     href: "/logs/compliance/alarm-extinguisher" },
          { label: "Emergency Lighting",    href: "/logs/compliance/emergency-lighting" },
          { label: "Training Record",       href: "/logs/compliance/training-record" },
          { label: "Equipment Maintenance", href: "/logs/compliance/equipment-maintenance" },
          { label: "Staff Accident Log",    href: "/logs/compliance/staff-accident" },
          { label: "Accident & Incident",   href: "/logs/compliance/incident" },
          { label: "Hazard Report",         href: "/logs/compliance/hazard" },
          { label: "Customer Feedback & Complaint", href: "/logs/compliance/feedback" },
        ],
      },
      {
        label: "Front Staff Logs",
        icon: ClipboardCheck,
        children: [
          { label: "Staff Rota",          href: "/logs/front-staff/staff-rota" },
          { label: "Staff Sign In/Out",   href: "/logs/front-staff/sign-in-out" },
          { label: "EOD Report",          href: "/logs/front-staff/eod-report" },
          { label: "Driver Timesheets",   href: "/logs/front-staff/driver-timesheet" },
          { label: "Salary Timesheet",    href: "/logs/front-staff/salary-timesheet" },
          { label: "SFBB Logs",           href: "/logs/front-staff/sfbb" },
          { label: "Daily Task List",     href: "/logs/front-staff/cleaning" },
        ],
      },
      {
        label: "Kitchen Staff Logs",
        icon: ChefHat,
        children: [
          { label: "Delivery Temperature Log", href: "/logs/kitchen/delivery-temperature-log" },
          { label: "Cooking Temp Check Log",   href: "/logs/kitchen/cooking-temp-check-log" },
          { label: "Cooling Method Temp Log",  href: "/logs/kitchen/cooling-method-temp-log" },
          { label: "Laundry Log",              href: "/logs/kitchen/laundry-log" },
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
          { label: "H&S Policies",             href: "/hr/policies?cat=hs" },
          { label: "Fire Safety & Evacuation", href: "/hr/policies?cat=fire" },
          { label: "Equality & Diversity",     href: "/hr/policies?cat=equality" },
          { label: "Staff Handbook",           href: "/hr/policies?cat=handbook" },
          { label: "Risk Assessments",         href: "/hr/policies?cat=risk" },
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
  if (item.href) return pathname.startsWith(item.href.split("?")[0])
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
}: {
  item: NavItem
  depth?: number
  collapsed: boolean
  onClose?: () => void
  parentPath?: string
}) {
  const pathname = usePathname()
  const { isOpen, toggle } = useContext(AccordionContext)

  const path = parentPath ? `${parentPath}/${item.label}` : item.label
  const active = item.href ? pathname.startsWith(item.href.split("?")[0]) : false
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

  const [openKeys, setOpenKeys] = useState<Set<string>>(
    () => buildInitialOpenPaths(NAV, pathname)
  )

  useEffect(() => {
    setOpenKeys(buildInitialOpenPaths(NAV, pathname))
  }, [pathname])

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
