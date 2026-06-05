"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Trash2, CheckCircle, AlertTriangle, Check, X, Loader2 } from "lucide-react"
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

const rowSchema = z.object({
  date: z.string().min(1, "Date is required"),
  supplier: z.enum(["R", "V", "IB", "IM", "Other"]),
  otherSupplier: z.string().optional(),
  time: z.string().min(1, "Time is required"),
  foodItems: z.string().min(1, "Food items checked is required"),
  frozenTemp: z.enum(["Pass", "Fail", "n/a"]),
  frozenTempVal: z.string().optional(),
  chilledTemp: z.enum(["Pass", "Fail", "n/a"]),
  chilledTempVal: z.string().optional(),
  condition: z.enum(["Good", "Not Good"]),
  actionTaken: z.string().optional(),
  checkedBy: z.string().min(1, "Initials required").max(3, "Max 3 chars"),
}).superRefine((data, ctx) => {
  if (data.supplier === "Other" && (!data.otherSupplier || data.otherSupplier.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Required",
      path: ["otherSupplier"],
    });
  }
  const hasFail = data.frozenTemp === "Fail" || data.chilledTemp === "Fail";
  const isNotGood = data.condition === "Not Good";
  if ((hasFail || isNotGood) && (!data.actionTaken || data.actionTaken.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Required",
      path: ["actionTaken"],
    });
  }
});

const formSchema = z.object({
  deliveries: z.array(rowSchema),
})

type FormValues = z.infer<typeof formSchema>

const SUPPLIER_LABELS: Record<string, string> = {
  R: "R – Rahim",
  V: "V – M H Malik Produce",
  IB: "IB – Ibco Brothers",
  IM: "IM – Imex",
  Other: "Other",
}

export default function DeliveryTemperatureLogPage() {
  const { logs, addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const { register, control, handleSubmit, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deliveries: [
        {
          date: todayISO(),
          supplier: "R",
          otherSupplier: "",
          time: "",
          foodItems: "",
          frozenTemp: "n/a",
          frozenTempVal: "",
          chilledTemp: "n/a",
          chilledTempVal: "",
          condition: "Good",
          actionTaken: "",
          checkedBy: "",
        }
      ]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "deliveries",
  })

  const watchedDeliveries = watch("deliveries")

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))

    try {
      // Add each delivery as a separate log entry
      data.deliveries.forEach(row => {
        addLog({
          branch: user?.branch ?? "Dalston",
          form_type: "Delivery Temperature Log",
          submitted_by: user?.name ?? row.checkedBy,
          date: row.date,
          data: {
            date: row.date,
            supplier: row.supplier,
            other_supplier: row.otherSupplier,
            time: row.time,
            food_items: row.foodItems,
            frozen_temp: row.frozenTemp,
            frozen_temp_val: row.frozenTempVal,
            chilled_temp: row.chilledTemp,
            chilled_temp_val: row.chilledTempVal,
            condition: row.condition,
            action_taken: row.actionTaken,
            checked_by: row.checkedBy,
          }
        })
      })

      toast.success(`Successfully submitted ${data.deliveries.length} delivery records.`)
      reset({
        deliveries: [
          {
            date: todayISO(),
            supplier: "R",
            otherSupplier: "",
            time: "",
            foodItems: "",
            frozenTemp: "n/a",
            frozenTempVal: "",
            chilledTemp: "n/a",
            chilledTempVal: "",
            condition: "Good",
            actionTaken: "",
            checkedBy: "",
          }
        ]
      })
    } catch (e) {
      toast.error("Failed to submit logs.")
    } finally {
      setSubmitting(false)
    }
  }

  // Fetch previous submissions for the table
  const history = logs
    .filter(l => l.form_type === "Delivery Temperature Log" && (user?.role === "admin" || l.branch === user?.branch))
    .map(l => ({
      id: l.id,
      date: l.date,
      submitted_by: l.submitted_by,
      ...(l.data as Record<string, any>),
    })) as any[]

  const columns: Column<typeof history[number]>[] = [
    { key: "date", header: "Date", sortable: true },
    {
      key: "supplier",
      header: "Supplier",
      render: row => row.supplier === "Other" ? row.other_supplier : (SUPPLIER_LABELS[row.supplier] || row.supplier),
    },
    { key: "food_items", header: "Items" },
    {
      key: "frozen_temp",
      header: "Frozen Temp",
      render: row => {
        if (row.frozen_temp === "Pass") {
          return (
            <Badge variant="success" className="gap-1">
              <Check className="h-3 w-3" /> Pass {row.frozen_temp_val ? `(${row.frozen_temp_val})` : ""}
            </Badge>
          )
        }
        if (row.frozen_temp === "Fail") {
          return (
            <Badge variant="danger" className="gap-1">
              <X className="h-3 w-3" /> Fail {row.frozen_temp_val ? `(${row.frozen_temp_val})` : ""}
            </Badge>
          )
        }
        return <span className="text-muted-foreground text-xs">n/a</span>
      }
    },
    {
      key: "chilled_temp",
      header: "Chilled Temp",
      render: row => {
        if (row.chilled_temp === "Pass") {
          return (
            <Badge variant="success" className="gap-1">
              <Check className="h-3 w-3" /> Pass {row.chilled_temp_val ? `(${row.chilled_temp_val})` : ""}
            </Badge>
          )
        }
        if (row.chilled_temp === "Fail") {
          return (
            <Badge variant="danger" className="gap-1">
              <X className="h-3 w-3" /> Fail {row.chilled_temp_val ? `(${row.chilled_temp_val})` : ""}
            </Badge>
          )
        }
        return <span className="text-muted-foreground text-xs">n/a</span>
      }
    },
    {
      key: "condition",
      header: "Condition",
      render: row => row.condition === "Good" ? (
        <Badge variant="success">Good</Badge>
      ) : (
        <Badge variant="danger" className="gap-1">
          <AlertTriangle className="h-3 w-3" /> Not Good
        </Badge>
      ),
    },
    {
      key: "action_taken",
      header: "Action Taken",
      render: row => row.action_taken || <span className="text-muted-foreground">—</span>,
    },
    { key: "checked_by", header: "Checked By" },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="General Delivery & Temperature Record" description="Kitchen Staff Logs" />

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-800">New Delivery Entries</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs hover:bg-slate-100"
              onClick={() => append({
                date: todayISO(),
                supplier: "R",
                otherSupplier: "",
                time: "",
                foodItems: "",
                frozenTemp: "n/a",
                frozenTempVal: "",
                chilledTemp: "n/a",
                chilledTempVal: "",
                condition: "Good",
                actionTaken: "",
                checkedBy: "",
              })}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Another Delivery
            </Button>
          </div>
          <p className="text-xs text-muted-foreground italic mt-2">
            "All deliveries received must be checked and documented here, any issues must be documented on the note column and senior management must be informed immediately."
          </p>
        </CardHeader>
        <CardContent className="p-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-4 divide-y divide-slate-100">
              {fields.map((field, index) => {
                const supplier = watchedDeliveries[index]?.supplier
                const condition = watchedDeliveries[index]?.condition
                const frozenTemp = watchedDeliveries[index]?.frozenTemp
                const chilledTemp = watchedDeliveries[index]?.chilledTemp

                const showManagementAlert = condition === "Not Good"
                const showActionRequired = condition === "Not Good" || frozenTemp === "Fail" || chilledTemp === "Fail"

                const rowErrors = errors.deliveries?.[index]

                return (
                  <div key={field.id} className="pt-4 first:pt-0 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Delivery #{index + 1}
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
                      {/* Date & Time */}
                      <div className="space-y-1">
                        <Label className="text-xs">Date</Label>
                        <Input type="date" {...register(`deliveries.${index}.date`)} />
                        {rowErrors?.date && <p className="text-[10px] text-red-500">{rowErrors.date.message}</p>}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Time</Label>
                        <Input type="time" {...register(`deliveries.${index}.time`)} />
                        {rowErrors?.time && <p className="text-[10px] text-red-500">{rowErrors.time.message}</p>}
                      </div>

                      {/* Supplier */}
                      <div className="space-y-1">
                        <Label className="text-xs">Supplier</Label>
                        <select
                          {...register(`deliveries.${index}.supplier`)}
                          className="w-full h-10 px-3 py-2 border rounded-md text-sm bg-background border-input focus:outline-none focus:ring-1 focus:ring-ring"
                        >
                          <option value="R">R – Rahim</option>
                          <option value="V">V – M H Malik Produce</option>
                          <option value="IB">IB – Ibco Brothers</option>
                          <option value="IM">IM – Imex</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {supplier === "Other" && (
                        <div className="space-y-1">
                          <Label className="text-xs">Supplier Full Name</Label>
                          <Input placeholder="Enter supplier name" {...register(`deliveries.${index}.otherSupplier`)} />
                          {rowErrors?.otherSupplier && (
                            <p className="text-[10px] text-red-500">{rowErrors.otherSupplier.message}</p>
                          )}
                        </div>
                      )}

                      {/* Food Items Checked */}
                      <div className="space-y-1 md:col-span-2">
                        <Label className="text-xs">Food Items Checked</Label>
                        <Input placeholder="Basmati rice, oil, etc." {...register(`deliveries.${index}.foodItems`)} />
                        {rowErrors?.foodItems && <p className="text-[10px] text-red-500">{rowErrors.foodItems.message}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-start pt-2">
                      {/* Frozen Temp */}
                      <div className="space-y-2 border border-slate-100 p-2.5 rounded-lg bg-slate-50/20">
                        <Label className="text-xs font-medium block">Frozen Temp (-18°C to -22°C)</Label>
                        <div className="flex gap-3 mt-1.5">
                          {["Pass", "Fail", "n/a"].map((opt) => (
                            <label key={opt} className="flex items-center gap-1.5 text-xs cursor-pointer">
                              <input
                                type="radio"
                                value={opt}
                                {...register(`deliveries.${index}.frozenTemp`)}
                                className="h-3.5 w-3.5 text-primary border-slate-300"
                              />
                              {opt === "Pass" ? "✓ Pass" : opt === "Fail" ? "✗ Fail" : "n/a"}
                            </label>
                          ))}
                        </div>
                        {frozenTemp !== "n/a" && (
                          <div className="mt-2">
                            <Input
                              placeholder="e.g. -20°C"
                              className="h-8 text-xs"
                              {...register(`deliveries.${index}.frozenTempVal`)}
                            />
                          </div>
                        )}
                      </div>

                      {/* Chilled Temp */}
                      <div className="space-y-2 border border-slate-100 p-2.5 rounded-lg bg-slate-50/20">
                        <Label className="text-xs font-medium block">Chilled Temp (0°C to 8°C)</Label>
                        <div className="flex gap-3 mt-1.5">
                          {["Pass", "Fail", "n/a"].map((opt) => (
                            <label key={opt} className="flex items-center gap-1.5 text-xs cursor-pointer">
                              <input
                                type="radio"
                                value={opt}
                                {...register(`deliveries.${index}.chilledTemp`)}
                                className="h-3.5 w-3.5 text-primary border-slate-300"
                              />
                              {opt === "Pass" ? "✓ Pass" : opt === "Fail" ? "✗ Fail" : "n/a"}
                            </label>
                          ))}
                        </div>
                        {chilledTemp !== "n/a" && (
                          <div className="mt-2">
                            <Input
                              placeholder="e.g. 3°C"
                              className="h-8 text-xs"
                              {...register(`deliveries.${index}.chilledTempVal`)}
                            />
                          </div>
                        )}
                      </div>

                      {/* Condition */}
                      <div className="space-y-2 border border-slate-100 p-2.5 rounded-lg bg-slate-50/20">
                        <Label className="text-xs font-medium block">Condition</Label>
                        <div className="flex gap-4 mt-1.5">
                          {["Good", "Not Good"].map((opt) => (
                            <label key={opt} className="flex items-center gap-1.5 text-xs cursor-pointer">
                              <input
                                type="radio"
                                value={opt}
                                {...register(`deliveries.${index}.condition`)}
                                className="h-3.5 w-3.5 text-primary border-slate-300"
                              />
                              {opt === "Good" ? "✓ Good" : "✗ Not Good"}
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Action Taken */}
                      <div className="space-y-1 md:col-span-2">
                        <Label className="text-xs">
                          Any Action Taken {showActionRequired && <span className="text-red-500">*</span>}
                        </Label>
                        <Input
                          placeholder={showActionRequired ? "Describe rejection/issue action taken (Required)" : "Action taken if issues occur"}
                          {...register(`deliveries.${index}.actionTaken`)}
                          className={showActionRequired && !watchedDeliveries[index]?.actionTaken ? "border-red-300 focus-visible:ring-red-400" : ""}
                        />
                        {rowErrors?.actionTaken && (
                          <p className="text-[10px] text-red-500 font-medium">{rowErrors.actionTaken.message}</p>
                        )}
                      </div>
                    </div>

                    {showManagementAlert && (
                      <div className="flex items-center gap-2 p-2.5 rounded-md bg-red-50 border border-red-100 text-red-700 text-xs font-medium">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-red-500 animate-pulse" />
                        <span>Senior management must be informed immediately!</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Checked By (Initials)</Label>
                        <Input placeholder="e.g. MA" {...register(`deliveries.${index}.checkedBy`)} maxLength={3} />
                        {rowErrors?.checkedBy && (
                          <p className="text-[10px] text-red-500">{rowErrors.checkedBy.message}</p>
                        )}
                      </div>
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
                  "Submit All Records"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="text-[11px] text-muted-foreground p-3 bg-slate-50 border rounded-lg">
        {SUPPLIER_LABELS.R}
        <span className="mx-2">|</span>
        {SUPPLIER_LABELS.V}
        <span className="mx-2">|</span>
        {SUPPLIER_LABELS.IB}
        <span className="mx-2">|</span>
        {SUPPLIER_LABELS.IM}
        <span className="mx-2">|</span>
        *Company = R – Rahim, V – M H Malik Produce, IB – Ibco Brothers, IM – Imex, Other – Please write full name of all other retailers delivering to your branch
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-800">Previous Submissions</h3>
        <DataTable data={history} columns={columns} searchable={true} searchKeys={["supplier", "food_items", "checked_by"]} emptyMessage="No previous submissions found." />
      </div>
    </div>
  )
}
