"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Trash2, CheckCircle, AlertTriangle, Check, X, ShieldAlert, Loader2 } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { Badge } from "@/components/ui/badge"
import { todayISO } from "@/lib/utils"

const FOOD_MAP: Record<string, string> = {
  C: "Chicken (C)",
  M: "Meat (M)",
  P: "Potato (P)",
  V: "Vegetable (V)",
  S: "Sag (S)",
  D: "Dall (D)",
}

const rowSchema = z.object({
  date: z.string().min(1, "Date is required"),
  food: z.enum(["C", "M", "P", "V", "S", "D"]),
  time: z.string().min(1, "Time is required"),
  coreTemp: z.number({ message: "Must be a number" }).min(0, "Temp must be >= 0"),
  correctiveAction: z.string().optional(),
  signed: z.string().min(1, "Initials required").max(3, "Max 3 chars"),
}).superRefine((data, ctx) => {
  if (data.coreTemp < 75 && (!data.correctiveAction || data.correctiveAction.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Required if temp is below 75°C",
      path: ["correctiveAction"],
    });
  }
});

const formSchema = z.object({
  entries: z.array(rowSchema),
})

type FormValues = z.infer<typeof formSchema>

export default function CookingTempCheckLogPage() {
  const { logs, addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, control, handleSubmit, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      entries: [
        {
          date: todayISO(),
          food: "C",
          time: "",
          coreTemp: undefined as any,
          correctiveAction: "",
          signed: "",
        }
      ]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "entries",
  })

  const watchedEntries = watch("entries")

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))

    try {
      data.entries.forEach(row => {
        addLog({
          branch: user?.branch ?? "Dalston",
          form_type: "Cooking Temp Check Log",
          submitted_by: user?.name ?? row.signed,
          date: row.date,
          data: {
            date: row.date,
            food: row.food,
            time: row.time,
            core_temp: row.coreTemp,
            corrective_action: row.correctiveAction,
            signed: row.signed,
          }
        })
      })

      toast.success(`Successfully submitted ${data.entries.length} temp check logs.`)
      reset({
        entries: [
          {
            date: todayISO(),
            food: "C",
            time: "",
            coreTemp: undefined as any,
            correctiveAction: "",
            signed: "",
          }
        ]
      })
    } catch (e) {
      toast.error("Failed to submit logs.")
    } finally {
      setSubmitting(false)
    }
  }

  // Fetch previous submissions
  const history = logs
    .filter(l => l.form_type === "Cooking Temp Check Log" && (user?.role === "admin" || l.branch === user?.branch))
    .map(l => ({
      id: l.id,
      date: l.date,
      submitted_by: l.submitted_by,
      ...(l.data as Record<string, any>),
    })) as any[]

  const columns: Column<typeof history[number]>[] = [
    { key: "date", header: "Date", sortable: true },
    {
      key: "food",
      header: "Food",
      render: row => FOOD_MAP[row.food] || row.food,
    },
    { key: "time", header: "Time" },
    {
      key: "core_temp",
      header: "Core Temp",
      render: row => `${row.core_temp}°C`,
    },
    {
      key: "status",
      header: "Status",
      render: row => {
        const temp = Number(row.core_temp)
        if (temp < 65) {
          return (
            <Badge variant="danger" className="gap-1">
              <X className="h-3 w-3" /> FAIL
            </Badge>
          )
        }
        if (temp >= 65 && temp < 75) {
          return (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3 w-3" /> WARNING
            </Badge>
          )
        }
        return (
          <Badge variant="success" className="gap-1">
            <Check className="h-3 w-3" /> PASS
          </Badge>
        )
      }
    },
    {
      key: "corrective_action",
      header: "Corrective Action",
      render: row => row.corrective_action || <span className="text-muted-foreground">—</span>,
    },
    { key: "signed", header: "Signed" },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Cooking Temperature Method Record" description="Kitchen Staff Logs" />

      {/* Guide Card */}
      <div className="p-4 bg-slate-900 text-slate-100 rounded-lg shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Temperature Guide Standards</h4>
          <p className="text-[11px] text-slate-300 mt-0.5">Please check core temperature levels according to time requirements.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge className="bg-slate-800 border-slate-700 text-slate-200">65°C - 10min</Badge>
          <Badge className="bg-slate-800 border-slate-700 text-slate-200">70°C - 2min</Badge>
          <Badge className="bg-slate-800 border-slate-700 text-slate-200">75°C - 30sec</Badge>
          <Badge className="bg-slate-800 border-slate-700 text-slate-200">80°C - 6sec</Badge>
        </div>
      </div>

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-800">New Cooking Temp Checks</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs hover:bg-slate-100"
              onClick={() => append({
                date: todayISO(),
                food: "C",
                time: "",
                coreTemp: undefined as any,
                correctiveAction: "",
                signed: "",
              })}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Row
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-4 divide-y divide-slate-100">
              {fields.map((field, index) => {
                const tempVal = watchedEntries[index]?.coreTemp
                const hasTemp = tempVal !== undefined && tempVal !== null && !isNaN(Number(tempVal))
                const temp = Number(tempVal)

                let alertVariant: "none" | "danger" | "warning" | "success" = "none"
                let alertMessage = ""

                if (hasTemp) {
                  if (temp < 65) {
                    alertVariant = "danger"
                    alertMessage = "Temperature too low — food unsafe. Corrective action required."
                  } else if (temp >= 65 && temp < 75) {
                    alertVariant = "warning"
                    alertMessage = "Check cooking time to ensure safety standard met."
                  } else if (temp >= 75) {
                    alertVariant = "success"
                    alertMessage = "Temperature acceptable."
                  }
                }

                const actionRequired = hasTemp && temp < 75
                const rowErrors = errors.entries?.[index]

                return (
                  <div key={field.id} className="pt-4 first:pt-0 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Check #{index + 1}
                      </span>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                      {/* Date & Food */}
                      <div className="space-y-1">
                        <Label className="text-xs">Date</Label>
                        <Input type="date" {...register(`entries.${index}.date`)} />
                        {rowErrors?.date && <p className="text-[10px] text-red-500">{rowErrors.date.message}</p>}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Food Item</Label>
                        <select
                          {...register(`entries.${index}.food`)}
                          className="w-full h-10 px-3 py-2 border rounded-md text-sm bg-background border-input focus:outline-none focus:ring-1 focus:ring-ring"
                        >
                          <option value="C">Chicken (C)</option>
                          <option value="M">Meat (M)</option>
                          <option value="P">Potato (P)</option>
                          <option value="V">Vegetable (V)</option>
                          <option value="S">Sag (S)</option>
                          <option value="D">Dall (D)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Time</Label>
                        <Input type="time" {...register(`entries.${index}.time`)} />
                        {rowErrors?.time && <p className="text-[10px] text-red-500">{rowErrors.time.message}</p>}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Core Temp (°C)</Label>
                        <Input type="number" step="0.1" placeholder="e.g. 75" {...register(`entries.${index}.coreTemp`, { valueAsNumber: true })} />
                        {rowErrors?.coreTemp && <p className="text-[10px] text-red-500">{rowErrors.coreTemp.message}</p>}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Signed / Initials</Label>
                        <Input placeholder="e.g. RA" {...register(`entries.${index}.signed`)} maxLength={3} />
                        {rowErrors?.signed && <p className="text-[10px] text-red-500">{rowErrors.signed.message}</p>}
                      </div>
                    </div>

                    {/* Temperature Alerts */}
                    {alertVariant !== "none" && (
                      <div className={`flex items-center gap-2 p-2.5 rounded-md text-xs font-medium border ${
                        alertVariant === "danger"
                          ? "bg-red-50 border-red-100 text-red-700"
                          : alertVariant === "warning"
                          ? "bg-amber-50 border-amber-100 text-amber-700"
                          : "bg-emerald-50 border-emerald-100 text-emerald-700"
                      }`}>
                        {alertVariant === "danger" && <ShieldAlert className="h-4 w-4 shrink-0 text-red-500 animate-bounce" />}
                        {alertVariant === "warning" && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />}
                        {alertVariant === "success" && <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />}
                        <span>{alertMessage}</span>
                      </div>
                    )}

                    {/* Corrective Action */}
                    <div className="space-y-1 pt-1">
                      <Label className="text-xs">
                        Corrective Action / Probe Sanitisation {actionRequired && <span className="text-red-500">*</span>}
                      </Label>
                      <Input
                        placeholder={actionRequired ? "Describe corrective action (required for temp < 75°C)" : "e.g. Probe sanitised before and after check"}
                        {...register(`entries.${index}.correctiveAction`)}
                        className={actionRequired && !watchedEntries[index]?.correctiveAction ? "border-red-300 focus-visible:ring-red-400" : ""}
                      />
                      {rowErrors?.correctiveAction && (
                        <p className="text-[10px] text-red-500 font-medium">{rowErrors.correctiveAction.message}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <Button type="submit" disabled={submitting} className="w-full sm:w-auto bg-slate-900 text-white hover:bg-slate-800">
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit All Checks"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-800">Previous Submissions</h3>
        <DataTable data={history} columns={columns} searchable={true} searchKeys={["food", "signed"]} emptyMessage="No previous submissions found." />
      </div>
    </div>
  )
}
