"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { AlertTriangle, CheckCircle, ShieldAlert, Check, X, Loader2 } from "lucide-react"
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

const METHOD_MAP: Record<string, string> = {
  S: "S — Spreading food on 1/1 Tray and left in cooler area",
  Other: "Other (custom method)",
}

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  food: z.enum(["C", "M", "P", "V", "S", "D"]),
  startTemp: z.number({ message: "Must be a number" }).min(0, "Start temp must be >= 0"),
  method: z.enum(["S", "Other"]),
  otherMethodDetail: z.string().optional(),
  timeTo8c: z.number({ message: "Must be a number" }).min(0, "Cooling time must be >= 0"),
  finalTemp: z.number({ message: "Must be a number" }).min(-10, "Final temp must be valid"),
  correctiveAction: z.string().optional(),
  initials: z.string().min(1, "Initials required").max(3, "Max 3 chars"),
}).superRefine((data, ctx) => {
  if (data.method === "Other" && (!data.otherMethodDetail || data.otherMethodDetail.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Please describe the cooling method",
      path: ["otherMethodDetail"],
    });
  }
  if (data.finalTemp > 8 && (!data.correctiveAction || data.correctiveAction.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Corrective action details are required when food fails to reach 8°C",
      path: ["correctiveAction"],
    });
  }
});

type FormValues = z.infer<typeof schema>

export default function CoolingMethodTempLogPage() {
  const { logs, addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: todayISO(),
      startTime: "",
      food: "C",
      startTemp: undefined as any,
      method: "S",
      otherMethodDetail: "",
      timeTo8c: undefined as any,
      finalTemp: undefined as any,
      correctiveAction: "",
      initials: "",
    }
  })

  const watchedMethod = watch("method")
  const watchedFinalTemp = watch("finalTemp")
  const watchedTimeTo8c = watch("timeTo8c")

  const finalTempNum = watchedFinalTemp !== undefined && watchedFinalTemp !== null && !isNaN(Number(watchedFinalTemp)) ? Number(watchedFinalTemp) : null
  const timeTo8cNum = watchedTimeTo8c !== undefined && watchedTimeTo8c !== null && !isNaN(Number(watchedTimeTo8c)) ? Number(watchedTimeTo8c) : null

  let statusText = ""
  let statusVariant: "none" | "success" | "warning" | "danger" = "none"

  if (finalTempNum !== null && timeTo8cNum !== null) {
    if (finalTempNum > 8) {
      statusVariant = "danger"
      statusText = "FAIL — Food did not reach safe temperature. Do not use. Discard and record."
    } else if (timeTo8cNum > 80) {
      statusVariant = "warning"
      statusText = "Cooling took longer than recommended 80 minutes."
    } else {
      statusVariant = "success"
      statusText = "PASS — Safe to store."
    }
  }

  const actionRequired = finalTempNum !== null && finalTempNum > 8

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))

    try {
      addLog({
        branch: user?.branch ?? "Dalston",
        form_type: "Cooling Method Temp Log",
        submitted_by: user?.name ?? data.initials,
        date: data.date,
        data: {
          date: data.date,
          start_time: data.startTime,
          food: data.food,
          start_temp: data.startTemp,
          method: data.method,
          other_method_detail: data.otherMethodDetail,
          time_to_8c: data.timeTo8c,
          final_temp: data.finalTemp,
          corrective_action: data.correctiveAction,
          initials: data.initials,
        }
      })

      toast.success("Cooling log submitted successfully.")
      reset({
        date: todayISO(),
        startTime: "",
        food: "C",
        startTemp: undefined as any,
        method: "S",
        otherMethodDetail: "",
        timeTo8c: undefined as any,
        finalTemp: undefined as any,
        correctiveAction: "",
        initials: "",
      })
    } catch (e) {
      toast.error("Failed to submit log.")
    } finally {
      setSubmitting(false)
    }
  }

  // Fetch history submissions
  const history = logs
    .filter(l => l.form_type === "Cooling Method Temp Log" && (user?.role === "admin" || l.branch === user?.branch))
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
    {
      key: "start_temp",
      header: "Start Temp",
      render: row => `${row.start_temp}°C`,
    },
    {
      key: "method",
      header: "Method",
      render: row => row.method === "Other" ? row.other_method_detail : "Spreading (S)",
    },
    {
      key: "time_to_8c",
      header: "Time to Cool",
      render: row => `${row.time_to_8c} mins`,
    },
    {
      key: "final_temp",
      header: "Final Temp",
      render: row => `${row.final_temp}°C`,
    },
    {
      key: "status",
      header: "Status",
      render: row => {
        const finalT = Number(row.final_temp)
        const coolTime = Number(row.time_to_8c)
        if (finalT > 8) {
          return (
            <Badge variant="danger" className="gap-1">
              <X className="h-3 w-3" /> FAIL
            </Badge>
          )
        }
        if (coolTime > 80) {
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
    { key: "initials", header: "Initials" },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Cooling Method Record" description="Kitchen Staff Logs" />

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-sm font-semibold text-slate-800">Cooling Entry Details</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Date */}
              <div className="space-y-1">
                <Label className="text-xs">Date</Label>
                <Input type="date" {...register("date")} />
                {errors.date && <p className="text-[10px] text-red-500">{errors.date.message}</p>}
              </div>

              {/* Start Time */}
              <div className="space-y-1">
                <Label className="text-xs">Start Time</Label>
                <Input type="time" {...register("startTime")} />
                {errors.startTime && <p className="text-[10px] text-red-500">{errors.startTime.message}</p>}
              </div>

              {/* Food Selection */}
              <div className="space-y-1">
                <Label className="text-xs">Food Item</Label>
                <select
                  {...register("food")}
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

              {/* Start Temp */}
              <div className="space-y-1">
                <Label className="text-xs">Start Temperature (°C)</Label>
                <Input type="number" step="0.1" placeholder="e.g. 85" {...register("startTemp", { valueAsNumber: true })} />
                {errors.startTemp && <p className="text-[10px] text-red-500">{errors.startTemp.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* Cooling Method */}
              <div className="space-y-1 col-span-1 sm:col-span-2">
                <Label className="text-xs">Cooling Method</Label>
                <select
                  {...register("method")}
                  className="w-full h-10 px-3 py-2 border rounded-md text-sm bg-background border-input focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="S">S — Spreading food on 1/1 Tray and left in cooler area</option>
                  <option value="Other">Other — Please describe method</option>
                </select>
              </div>

              {/* Initials */}
              <div className="space-y-1 col-span-1">
                <Label className="text-xs">Initials</Label>
                <Input placeholder="e.g. RA" {...register("initials")} maxLength={3} />
                {errors.initials && <p className="text-[10px] text-red-500">{errors.initials.message}</p>}
              </div>
            </div>

            {/* Other Method Detail */}
            {watchedMethod === "Other" && (
              <div className="space-y-1">
                <Label className="text-xs">Describe Method</Label>
                <Input placeholder="e.g. blast chiller used" {...register("otherMethodDetail")} />
                {errors.otherMethodDetail && <p className="text-[10px] text-red-500">{errors.otherMethodDetail.message}</p>}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Time to 8°C */}
              <div className="space-y-1">
                <Label className="text-xs">Time to 8°C or below (Minutes)</Label>
                <Input type="number" placeholder="Target within 80 minutes" {...register("timeTo8c", { valueAsNumber: true })} />
                {errors.timeTo8c && <p className="text-[10px] text-red-500">{errors.timeTo8c.message}</p>}
              </div>

              {/* Final Temp */}
              <div className="space-y-1">
                <Label className="text-xs">Final Temperature (°C)</Label>
                <Input type="number" step="0.1" placeholder="Must be <= 8°C" {...register("finalTemp", { valueAsNumber: true })} />
                {errors.finalTemp && <p className="text-[10px] text-red-500">{errors.finalTemp.message}</p>}
              </div>
            </div>

            {/* Validation Alerts */}
            {statusVariant !== "none" && (
              <div className={`flex items-center gap-2 p-3 rounded-md text-xs font-medium border ${
                statusVariant === "danger"
                  ? "bg-red-50 border-red-100 text-red-700"
                  : statusVariant === "warning"
                  ? "bg-amber-50 border-amber-100 text-amber-700"
                  : "bg-emerald-50 border-emerald-100 text-emerald-700"
              }`}>
                {statusVariant === "danger" && <ShieldAlert className="h-4 w-4 shrink-0 text-red-500 animate-pulse" />}
                {statusVariant === "warning" && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />}
                {statusVariant === "success" && <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />}
                <span>{statusText}</span>
              </div>
            )}

            {/* Action Taken / Discard note */}
            <div className="space-y-1">
              <Label className="text-xs">
                Corrective Action details {actionRequired && <span className="text-red-500">*</span>}
              </Label>
              <Input
                placeholder={actionRequired ? "Food must be discarded. Describe here (required)." : "Describe action taken if temp or time threshold exceeded"}
                {...register("correctiveAction")}
                className={actionRequired && !watch("correctiveAction") ? "border-red-300 focus-visible:ring-red-400" : ""}
              />
              {errors.correctiveAction && <p className="text-[10px] text-red-500 font-medium">{errors.correctiveAction.message}</p>}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <Button type="submit" disabled={submitting} className="w-full sm:w-auto bg-slate-900 text-white hover:bg-slate-800">
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Cooling Record"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-800">Previous Submissions</h3>
        <DataTable data={history} columns={columns} searchable={true} searchKeys={["food", "initials"]} emptyMessage="No previous submissions found." />
      </div>
    </div>
  )
}
