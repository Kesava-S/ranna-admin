"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Pencil, Check, X } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { LogFormWrapper } from "@/components/forms/LogFormWrapper"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { todayISO } from "@/lib/utils"

// ── Equipment list ────────────────────────────────────────────────────────

const EQUIPMENT_NAMES = [
  "A/c Unit",
  "Ice Cream Display Freezer",
  "Coco cola fridge",
  "3 door chutney fridge",
  "Microwave",
  "Easy Zaap",
  "Freezers",
  "Cold Room / Food Fridge / Veg Fridge",
  "Prep Fridge",
  "Hot Cupboard",
  "11 burner Cooker",
  "Tandoori",
  "Canopy + Fan + Outside canopy",
  "Mince Machine",
  "Fryer",
  "Yellow Blender",
  "Veg Blender",
  "Sauce Blender",
  "Front Heaters",
  "Shutter",
]

type EquipmentRow = {
  name: string
  location: string
  serial: string
  frequency: string
  lastService: string
}

const INITIAL_ROWS: EquipmentRow[] = EQUIPMENT_NAMES.map(name => ({
  name,
  location: "",
  serial: "",
  frequency: "",
  lastService: "",
}))

// ── Equipment Register ────────────────────────────────────────────────────

function EquipmentRegister() {
  const [rows, setRows] = useState<EquipmentRow[]>(INITIAL_ROWS)
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [buf, setBuf] = useState<Partial<EquipmentRow>>({})

  const startEdit = (i: number) => {
    setEditingIdx(i)
    setBuf({ ...rows[i] })
  }

  const saveEdit = (i: number) => {
    setRows(prev => prev.map((r, idx) => idx === i ? { ...r, ...buf } : r))
    setEditingIdx(null)
    toast.success("Equipment record updated")
  }

  const cancelEdit = () => setEditingIdx(null)

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        Reference list of all equipment tracked for maintenance.
        Click <strong>Edit</strong> on any row to update location, serial number, service frequency, or last service date.
      </p>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground w-8">#</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Equipment Name</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Location</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Serial / ID</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Service Frequency</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Last Service Date</th>
              <th className="w-20" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const isEditing = editingIdx === i
              return (
                <tr key={row.name} className="border-t border-border hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2 text-muted-foreground text-xs">{i + 1}</td>
                  <td className="px-3 py-2 font-medium">{row.name}</td>
                  {isEditing ? (
                    <>
                      <td className="px-3 py-1.5">
                        <Input
                          className="h-7 text-xs"
                          value={buf.location ?? ""}
                          onChange={e => setBuf(b => ({ ...b, location: e.target.value }))}
                          placeholder="Location"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <Input
                          className="h-7 text-xs"
                          value={buf.serial ?? ""}
                          onChange={e => setBuf(b => ({ ...b, serial: e.target.value }))}
                          placeholder="Serial / ID"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <Input
                          className="h-7 text-xs"
                          value={buf.frequency ?? ""}
                          onChange={e => setBuf(b => ({ ...b, frequency: e.target.value }))}
                          placeholder="e.g. Annually"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <Input
                          className="h-7 text-xs"
                          type="date"
                          value={buf.lastService ?? ""}
                          onChange={e => setBuf(b => ({ ...b, lastService: e.target.value }))}
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <div className="flex gap-1">
                          <button
                            onClick={() => saveEdit(i)}
                            className="h-7 w-7 flex items-center justify-center rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="h-7 w-7 flex items-center justify-center rounded bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-3 py-2 text-muted-foreground">{row.location || "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.serial || "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.frequency || "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.lastService || "—"}</td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => startEdit(i)}
                          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Maintenance Record Form ───────────────────────────────────────────────

const maintenanceSchema = z.object({
  date:           z.string().min(1, "Required"),
  equipment:      z.string().min(1, "Required"),
  issue_type:     z.string().min(1, "Required"),
  action_taken:   z.string().min(2, "Required"),
  engineer_staff: z.string().min(1, "Required"),
  next_due:       z.string().optional(),
  signature:      z.string().min(1, "Required"),
})
type MaintenanceF = z.infer<typeof maintenanceSchema>

function MaintenanceRecordForm() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<MaintenanceF>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: { date: todayISO() },
  })

  const onSubmit = handleSubmit(async data => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({
      branch: user?.branch ?? "Dalston",
      form_type: "Equipment Maintenance Log",
      submitted_by: user?.name ?? "",
      date: data.date,
      data,
    })
    toast.success("Maintenance record submitted")
    reset({ date: todayISO() })
    setSubmitting(false)
  })

  return (
    <LogFormWrapper title="Maintenance Record" formType="Equipment Maintenance Log" onSubmit={() => onSubmit()} submitting={submitting}>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Date</Label>
          <Input type="date" {...register("date")} />
          {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Equipment</Label>
          <select
            {...register("equipment")}
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">Select equipment…</option>
            {EQUIPMENT_NAMES.map(e => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          {errors.equipment && <p className="text-xs text-destructive">{errors.equipment.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Issue / Service Type</Label>
          <Input placeholder="e.g. Annual service, Fault repair, Cleaning" {...register("issue_type")} />
          {errors.issue_type && <p className="text-xs text-destructive">{errors.issue_type.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Engineer / Staff</Label>
          <Input placeholder="Name of engineer or staff member" {...register("engineer_staff")} />
          {errors.engineer_staff && <p className="text-xs text-destructive">{errors.engineer_staff.message}</p>}
        </div>

        <div className="space-y-1 col-span-2">
          <Label>Action Taken</Label>
          <Textarea placeholder="Describe the work carried out…" rows={3} {...register("action_taken")} />
          {errors.action_taken && <p className="text-xs text-destructive">{errors.action_taken.message}</p>}
        </div>

        <div className="space-y-1">
          <Label>Next Service Due <span className="text-gray-400 font-normal">(optional)</span></Label>
          <Input type="date" {...register("next_due")} />
        </div>

        <div className="space-y-1">
          <Label>Signature / Initial</Label>
          <Input placeholder="Name or initials" {...register("signature")} />
          {errors.signature && <p className="text-xs text-destructive">{errors.signature.message}</p>}
        </div>
      </div>
    </LogFormWrapper>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────

export default function EquipmentMaintenancePage() {
  return (
    <div>
      <PageHeader title="Equipment Maintenance Log" description="Compliance Logs" />
      <Tabs defaultValue="record">
        <TabsList className="mb-4">
          <TabsTrigger value="record">Maintenance Record</TabsTrigger>
          <TabsTrigger value="register">Equipment Register</TabsTrigger>
        </TabsList>
        <TabsContent value="record"><MaintenanceRecordForm /></TabsContent>
        <TabsContent value="register"><EquipmentRegister /></TabsContent>
      </Tabs>
    </div>
  )
}
