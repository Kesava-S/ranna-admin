"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Info, X, Check } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn, todayISO } from "@/lib/utils"

// ── Operations guide modal ────────────────────────────────────────────────

const OPS_SECTIONS = [
  {
    title: "Before Opening — What to Do When You Arrive",
    items: [
      "Wear black shirt and look fresh & presentable; Ranna badge stuck on.",
      "Turn on all lights (front light, fridge light, ceiling lights).",
      "Turn the open sign and open shutters and doors. Doors must remain unlocked while someone is present at the front.",
      "Turn on all EPOS systems including printers; if not working report to manager immediately.",
      "Turn on all tablets: Just Eat PDQ (must show 3G/Wi-Fi), Deliveroo, Uber. Hungry House — open 9cookies app (password: 0000).",
      "Check PayPal and card machine for full battery charge.",
      "Check all drinks and ice cream fridges; refill as needed.",
      "Check front stock: till/card machine rolls, bags, hand tissue, cutlery, pens, stationary.",
      "Clean front area with anti-bacteria spray — top of fridges, desk top, delivery bag area, cushion area.",
      "Check all sauces: Mint sauce (min 50 weekday / 100 Fri–Sun), Onion salad (same), Mango & Lime pickle (min 20), Red chutney as needed.",
      "Till to have £80 change + £50 driver bag = £130 total. Change box should have £120 (6×£5, 3×£1, 1×50p, 1×20p, 1×10p, 1×5p).",
      "Prepare driver £10 money bags (4–5 bags): 8×£1, 2×50p, 3×20p, 3×10p, 3×1p & 1×2p.",
    ],
  },
  {
    title: "Phone Answering & Taking Orders",
    items: [
      "Always answer with a smile. Greet with 'Good evening Ranna' (no name) or 'Good evening [customer name]' if they have an account.",
      "Customer with name: confirm address, take order, repeat back to confirm all items, confirm total and payment method.",
      "Card payment by phone: add 50p to misc. Changes to set/platter meals: charge £1 per change. No changes on combi meals.",
      "Customer without name: ask name, postcode, full address with description for driver. Then follow standard procedure.",
      "All modifications (extra hot, garlic, etc.) must be changed on system AND informed to Head Chef via kitchen receipt.",
      "One receipt goes to kitchen, one printed at front — hang front receipt on right side of till rack.",
    ],
  },
  {
    title: "Walk-in Customers",
    items: [
      "Smile as soon as customer walks in; greet warmly and make small talk.",
      "Try to get their phone number and full address.",
      "If undecided, give menu and ask them to sit. Use the machine without phone recognition so calls don't distract.",
      "Take order, punch into correct table and send to kitchen.",
      "Bring hot plate first; say the name of each dish as you place it.",
      "After 5–7 minutes check back — is everything ok, anything else needed? Remove empty dishes.",
      "When finished: clear table, bring hot towel, offer dessert/tea/coffee, bring bill with one mint chocolate per person.",
      "For card payment: bring card machine. For cash: check at till, return change on a saucer.",
      "When leaving: return jacket if taken, open front door. Reset table to original format.",
    ],
  },
  {
    title: "Online Order Handling",
    items: [
      "Just Eat PDQ: must show 3G and Wi-Fi___33. Accept order, select plus-10-minutes time. Type into EPOS after tearing receipt.",
      "Dinnet: comes automatically to EPOS. Check if collection or delivery. For far delivery call customer to verify address.",
      "Hungry House: accept order, select 1 hour delivery. Type into EPOS if no printer.",
      "Delivery charge: £1 for E15, E13, E5, E8 (within 4 miles). 3–4 mile also £1. Loyalty exceptions charged accordingly.",
      "All delivery charges belong to the driver. If customer doesn't pay, driver still entitled.",
    ],
  },
  {
    title: "Order Completion & EOD Calculation",
    items: [
      "Customer paying cash: send order without clearing. Driver retains cash until end of shift.",
      "At shift end: total each driver's cash orders and request driver confirms their total. Then collect and clear each receipt.",
      "Arrange receipts by source (Hungry House, Just Eat, PayPal, etc.) — add total per section, write on top.",
      "Print EOD from till, check card payments match all online payments. Write card breakdown (JE, HH, PP, TC amounts).",
      "Tip = Taking minus card payment minus expenses, rounded to nearest £5. Total cash into bag.",
      "Any duplicate orders must be voided. Kitchen receipts torn through the middle at end of shift.",
    ],
  },
  {
    title: "Complaint Handling",
    items: [
      "Late delivery: contact customer proactively, offer complimentary drink or 25% off next order (valid 1 month). Write on account with expiry.",
      "Upset customer (cold, missing item, wrong food): always apologise first. Authority to give 25% off next order (valid 1 month). Write on account.",
      "Food poisoning: listen → find out what food → check other deliveries → talk to Head Chef → report to manager → stop serving same food → head chef gives all-clear → refund full bill if our fault, contact affected customers.",
      "Staff issue: first discuss with individual. If ongoing → report to their manager and yours. If above fails → write to directors.",
    ],
  },
  {
    title: "Delivery Driver Management",
    items: [
      "Know who is working and their contact numbers at start of shift.",
      "Note any late arrivals at the beginning of shift.",
      "Note driver departure time per delivery — flag if taking too long.",
      "Drivers must be presentable at start of shift.",
      "Drivers returning from delivery must put bags away correctly and keep front area tidy.",
      "Collect all receipts at end of shift and destroy as advised.",
      "Orders dispatched first-come-first-served. Aim to deliver all orders within 45 minutes.",
    ],
  },
  {
    title: "Housekeeping Reference",
    items: [
      "Cloth colour code: Red = Toilets only, Blue = Front of House, Green = Kitchen. Replace daily, never mix areas.",
      "Front glass: clean every 5 days or after rain; quick wipe daily if dirty.",
      "Fridges (inside & outside): fortnightly — remove stock, check expiry, wipe shelves with food-safe disinfectant, clean seals.",
      "Weekly: top shelves, glass storage, internal windows, toilet doors, Shisha door, kitchen door, sofas.",
      "Saturday stock check: text what is required in front for the week. Sunday stock delivery: check expiry dates, FIFO.",
    ],
  },
]

function OpsModal({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0">
          <h2 className="font-semibold text-base text-gray-900">Front Staff Operations Guide</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-2">
          {OPS_SECTIONS.map((sec, i) => (
            <div key={i} className="rounded-lg border overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-left bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <span>{sec.title}</span>
                <span className="text-muted-foreground text-xs">{open === i ? "▲" : "▼"}</span>
              </button>
              {open === i && (
                <ul className="px-4 py-3 space-y-1.5 text-sm text-gray-700">
                  {sec.items.map((item, j) => (
                    <li key={j} className="flex gap-2">
                      <span className="text-muted-foreground shrink-0 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Checklist data ────────────────────────────────────────────────────────

const SECTIONS = [
  {
    time: "4:00pm – 5:30pm  Opening",
    color: "bg-blue-600",
    items: [
      "All appropriate lights switched on including outside lighting; turn sign to OPEN",
      "All tablets (Just Eat, Deliveroo, Uber), Epos, TVs, card machine and phones switched on, logged in and on charge",
      "Front door given quick clean with antibacterial and window spray; broom outside",
      "Use duster on all appliances including AC, wall frames and ceiling lights",
      "All tables and chairs given quick clean — dust free and tidy",
      "Vacuum carpet and corners; mop floor",
      "Sufficient paper rolls in each printer; additional roll placed above printers",
      "Front area clean and presentable; customer toilet has paper roll and hand soap",
      "Check for any pest with torch; confirm kitchen staff have done the same",
      "All chutneys and salad ready for the evening",
      "Check drinks and ice cream fridges; refill if required",
      "Ensure delivery bags, cutlery and tissues stocked and in correct position",
      "Check escape route and gangways — no obstacles",
      "Fire exit doors unobstructed inside and outside; doors left unlocked",
      "Fire extinguishers all in correct position and not tampered",
      "General fire safety check; all signage in correct position",
      "Emergency lights in working order (green light showing)",
      "All staff dressed appropriately (correct uniform, shoes, apron, hat)",
      "Fridge/freezer temp check and opening paperwork completed",
      "Staff sign-in sheet completed",
    ],
  },
  {
    time: "5:30pm – 9:30pm  During Service",
    color: "bg-green-600",
    items: [
      "Maintain cleanliness throughout shift; keep receipts organised",
      "Handle all calls, walk-ins and online orders professionally — must have smile at all times",
      "Monitor every order from kitchen to customer — hot and on time",
      "All manual entry orders carefully inputted; check items, name, address and telephone number",
      "All orders checked against receipt before adding chutneys, stapled on each corner with Ranna logo label in the middle",
      "Heavy bags go into a plastic bag and placed under the heat lamp",
      "Drinks kept separate from food bag; plastic bag added, placed to the side or in separate bag",
      "Clean customer toilet after every use or at least every hour if busy",
    ],
  },
  {
    time: "8:30pm – 10:00pm  Deep Clean Check",
    color: "bg-orange-500",
    items: [
      "Check daily deep cleaning schedule and ensure assigned tasks are completed",
    ],
  },
  {
    time: "10:00pm – Closing  End of Shift",
    color: "bg-red-600",
    items: [
      "EOD calculation done around 9:30pm on separate paper before close",
      "Driver calculation and sign-out timesheet completed",
      "Do not turn off any device until two minutes after closing time",
      "Complete EOD report correctly with delivery driver calculations and staff attendance",
      "All machinery not needed turned off; all lights switched off",
      "Gas turned off; windows and all exits locked before leaving",
      "All broken appliances reported to head office",
      "Any customer feedback reported to head office (good or bad)",
      "Opening/Closing paperwork check completed",
      "All staff must step out at end of shift time",
    ],
  },
]

const WEEKLY = [
  {
    day: "Monday",
    tasks: [
      "Fire alarm test",
      "Emergency lighting test",
      "Record results and send safety report",
      "Check first aid box is stocked",
    ],
  },
  { day: "Tuesday",  tasks: ["Send kitchen stock order to relevant person"] },
  { day: "Wednesday", tasks: ["General fire safety check", "Check all fire exit doors fully open — no obstruction"] },
  { day: "Thursday", tasks: ["Fire alarm tested", "Emergency light check", "Fire extinguisher checked", "Training record check"] },
  { day: "Friday",   tasks: ["Take picture of all letters and send to Afzal", "General fire safety check", "Fire exits check"] },
  {
    day: "Saturday",
    tasks: [
      "Check/send full front stock requirement for upcoming week",
      "Prepare and send next week's staff rota",
      "Compile and send staff working hours for the current week",
      "Current week cash & receipts calculation (by 6 PM) — keep ready for collection",
      "Check expiry date for drinks, ice cream and cakes; order if stock under 2 weeks",
    ],
  },
  {
    day: "Sunday",
    tasks: [
      "Check stock delivery, verify expiry dates in fridge, store correctly (FIFO — old first, new behind)",
      "Clean whole premises inside and outside, front area",
      "First Aid Box check",
      "Last Sunday of the month: SFBB 4-weekly checklist completed",
    ],
  },
]

const ALL_TASK_IDS = SECTIONS.flatMap((s, si) => s.items.map((_, ii) => `${si}-${ii}`))

// ── Page ──────────────────────────────────────────────────────────────────

export default function DailyTaskListPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [showInfo, setShowInfo] = useState(false)

  function toggle(id: string) {
    setChecked(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const total = ALL_TASK_IDS.length
  const done = ALL_TASK_IDS.filter(id => checked.has(id)).length
  const pct = total ? Math.round((done / total) * 100) : 0

  async function handleSubmit() {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Daily Task List",
      submitted_by: user?.name ?? "",
      date: todayISO(),
      data: { completed: done, total, percent: pct, checked: [...checked] },
    })
    toast.success("Daily task list submitted")
    setSub(false)
  }

  return (
    <div>
      <PageHeader title="Daily Task List" description="Front Staff Logs" />

      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Card className="flex-1 mr-4">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-sm font-medium">{done} / {total} tasks completed</span>
                <span className="text-sm font-semibold text-primary">{pct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>
            </CardContent>
          </Card>
          <button
            onClick={() => setShowInfo(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors shrink-0"
          >
            <Info className="h-3.5 w-3.5" /> Operations Guide
          </button>
        </div>

        {SECTIONS.map((section, si) => (
          <div key={si} className="rounded-lg border overflow-hidden">
            <div className={cn("px-4 py-2.5 text-white text-sm font-semibold", section.color)}>
              {section.time}
            </div>
            <div className="divide-y">
              {section.items.map((item, ii) => {
                const id = `${si}-${ii}`
                const isChecked = checked.has(id)
                return (
                  <button
                    key={ii}
                    onClick={() => toggle(id)}
                    className={cn(
                      "w-full flex items-start gap-3 px-4 py-3 text-left text-sm transition-colors",
                      isChecked ? "bg-green-50 text-green-800" : "hover:bg-muted/30"
                    )}
                  >
                    <div className={cn(
                      "mt-0.5 h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                      isChecked ? "bg-green-500 border-green-500" : "border-muted-foreground/30"
                    )}>
                      {isChecked && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span className={cn("leading-relaxed", isChecked && "line-through opacity-60")}>
                      {ii + 1}. {item}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <div className="rounded-lg border overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-700 text-white text-sm font-semibold">Weekly Tasks</div>
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-2 font-medium w-28">Day</th>
                <th className="text-left px-4 py-2 font-medium">Tasks</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {WEEKLY.map(w => (
                <tr key={w.day} className="hover:bg-muted/20 align-top">
                  <td className="px-4 py-2.5 font-medium">{w.day}</td>
                  <td className="px-4 py-2.5">
                    <ul className="space-y-1">
                      {w.tasks.map((t, i) => <li key={i} className="text-muted-foreground">• {t}</li>)}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Button onClick={handleSubmit} disabled={sub || done === 0}>
          {sub ? "Submitting…" : "Submit Completion Record"}
        </Button>
      </div>

      {showInfo && <OpsModal onClose={() => setShowInfo(false)} />}
    </div>
  )
}
