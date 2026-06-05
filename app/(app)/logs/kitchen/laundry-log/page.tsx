"use client"

import { useState, useEffect, useMemo } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Trash2, CheckCircle, AlertTriangle, Check, X, ClipboardList, Loader2 } from "lucide-react"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { Badge } from "@/components/ui/badge"
import { BRANCHES } from "@/lib/mock-data"
import { todayISO } from "@/lib/utils"

const laundryRowSchema = z.object({
  dateSent: z.string().min(1, "Date sent is required"),
  kitchenTowel: z.number({ message: "Must be a number" }).min(0, "Count must be >= 0"),
  apron: z.number({ message: "Must be a number" }).min(0, "Count must be >= 0"),
  glassCloth: z.number({ message: "Must be a number" }).min(0, "Count must be >= 0"),
  dateReceived: z.string().optional(),
  allReceived: z.enum(["Yes", "No", "Pending"]),
  issues: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.allReceived === "No" && (!data.issues || data.issues.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Issues description required when not all received",
      path: ["issues"],
    });
  }
});

const formSchema = z.object({
  rows: z.array(laundryRowSchema),
})

type FormValues = z.infer<typeof formSchema>

export default function LaundryLogPage() {
  const { logs, addLog } = useMockData()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState("Dalston")

  // Auto-fill branch from user
  useEffect(() => {
    if (user?.branch) {
      setSelectedBranch(user.branch)
    }
  }, [user])

  const { register, control, handleSubmit, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rows: [
        {
          dateSent: todayISO(),
          kitchenTowel: 0,
          apron: 0,
          glassCloth: 0,
          dateReceived: "",
          allReceived: "Pending",
          issues: "",
        }
      ]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rows",
  })

  const watchedRows = watch("rows")

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))

    try {
      data.rows.forEach(row => {
        addLog({
          branch: selectedBranch,
          form_type: "Laundry Log",
          submitted_by: user?.name ?? "Staff",
          date: row.dateSent,
          data: {
            date_sent: row.dateSent,
            kitchen_towel: row.kitchenTowel,
            apron: row.apron,
            glass_cloth: row.glassCloth,
            date_received: row.dateReceived,
            all_received: row.allReceived,
            issues: row.issues,
          }
        })
      })

      toast.success(`Successfully submitted ${data.rows.length} laundry records for branch ${selectedBranch}.`)
      reset({
        rows: [
          {
            dateSent: todayISO(),
            kitchenTowel: 0,
            apron: 0,
            glassCloth: 0,
            dateReceived: "",
            allReceived: "Pending",
            issues: "",
          }
        ]
      })
    } catch (e) {
      toast.error("Failed to submit laundry logs.")
    } finally {
      setSubmitting(false)
    }
  }

  // Filter laundry submissions by selected branch
  const history = useMemo(() => {
    return logs
      .filter(l => l.form_type === "Laundry Log" && l.branch === selectedBranch)
      .map(l => ({
        id: l.id,
        date: l.date,
        submitted_by: l.submitted_by,
        ...(l.data as Record<string, any>),
      })) as any[]
  }, [logs, selectedBranch])

  // Monthly totals calculated from selected branch submissions
  const totals = useMemo(() => {
    let towels = 0
    let aprons = 0
    let cloth = 0

    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    history.forEach(row => {
      if (!row.date_sent) return
      const date = new Date(row.date_sent)
      if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
        towels += Number(row.kitchen_towel || 0)
        aprons += Number(row.apron || 0)
        cloth += Number(row.glass_cloth || 0)
      }
    })

    return { towels, aprons, cloth }
  }, [history])

  // Sum of items in the current form entries (unsubmitted rows)
  const currentTotals = useMemo(() => {
    let towels = 0
    let aprons = 0
    let cloth = 0

    watchedRows?.forEach(row => {
      const t = Number(row?.kitchenTowel)
      const a = Number(row?.apron)
      const c = Number(row?.glassCloth)
      
      towels += isNaN(t) ? 0 : t
      aprons += isNaN(a) ? 0 : a
      cloth += isNaN(c) ? 0 : c
    })

    return { towels, aprons, cloth }
  }, [watchedRows])

  const columns: Column<typeof history[number]>[] = [
    { key: "date_sent", header: "Date Sent", sortable: true },
    { key: "kitchen_towel", header: "Kitchen Towel" },
    { key: "apron", header: "Apron" },
    { key: "glass_cloth", header: "Glass Cloth" },
    {
      key: "date_received",
      header: "Date Received",
      render: row => row.date_received || <span className="text-muted-foreground text-xs">Pending</span>,
    },
    {
      key: "all_received",
      header: "Status",
      render: row => {
        if (row.all_received === "Yes") {
          return <Badge variant="success">Yes</Badge>
        }
        if (row.all_received === "No") {
          return (
            <Badge variant="danger" className="gap-1">
              <X className="h-3 w-3" /> No
            </Badge>
          )
        }
        return <Badge variant="secondary">Pending</Badge>
      }
    },
    {
      key: "issues",
      header: "Issues",
      render: row => row.issues || <span className="text-muted-foreground">—</span>,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Laundry Log" description="Kitchen Staff Logs" />

      {/* Branch & Totals Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Branch Selector Card */}
        <Card className="border-slate-200 shadow-sm flex flex-col justify-center p-4">
          <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">Selected Branch</Label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            disabled={!!user?.branch}
            className="w-full h-10 px-3 py-2 border rounded-md text-sm bg-background border-input focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </Card>

        {/* Totals Card */}
        <Card className="border-slate-200 shadow-sm md:col-span-2 p-4 bg-slate-900 text-slate-100 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Monthly Laundry Summary</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Sum of items sent for the current calendar month ({new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}).</p>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-800">
              <p className="text-lg font-bold text-slate-100">{totals.towels}</p>
              <p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">Kitchen Towels</p>
            </div>
            <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-800">
              <p className="text-lg font-bold text-slate-100">{totals.aprons}</p>
              <p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">Aprons</p>
            </div>
            <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-800">
              <p className="text-lg font-bold text-slate-100">{totals.cloth}</p>
              <p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">Front Cloths</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Entry Form Card */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-800">New Laundry Records</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs hover:bg-slate-100"
              onClick={() => append({
                dateSent: todayISO(),
                kitchenTowel: 0,
                apron: 0,
                glassCloth: 0,
                dateReceived: "",
                allReceived: "Pending",
                issues: "",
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
                const allReceived = watchedRows[index]?.allReceived
                const issuesRequired = allReceived === "No"
                const rowErrors = errors.rows?.[index]

                return (
                  <div key={field.id} className="pt-4 first:pt-0 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Record #{index + 1}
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      {/* Date Sent */}
                      <div className="space-y-1">
                        <Label className="text-xs">Date Sent</Label>
                        <Input type="date" {...register(`rows.${index}.dateSent`)} />
                        {rowErrors?.dateSent && <p className="text-[10px] text-red-500">{rowErrors.dateSent.message}</p>}
                      </div>

                      {/* Towel count */}
                      <div className="space-y-1">
                        <Label className="text-xs">Kitchen Towels</Label>
                        <Input type="number" {...register(`rows.${index}.kitchenTowel`, { valueAsNumber: true })} />
                        {rowErrors?.kitchenTowel && <p className="text-[10px] text-red-500">{rowErrors.kitchenTowel.message}</p>}
                      </div>

                      {/* Apron count */}
                      <div className="space-y-1">
                        <Label className="text-xs">Aprons</Label>
                        <Input type="number" {...register(`rows.${index}.apron`, { valueAsNumber: true })} />
                        {rowErrors?.apron && <p className="text-[10px] text-red-500">{rowErrors.apron.message}</p>}
                      </div>

                      {/* Glass Cloth count */}
                      <div className="space-y-1">
                        <Label className="text-xs">Glass Cloths</Label>
                        <Input type="number" {...register(`rows.${index}.glassCloth`, { valueAsNumber: true })} />
                        {rowErrors?.glassCloth && <p className="text-[10px] text-red-500">{rowErrors.glassCloth.message}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-start pt-2">
                      {/* Date Received */}
                      <div className="space-y-1 col-span-1 md:col-span-2">
                        <Label className="text-xs">Date Received (optional)</Label>
                        <Input type="date" {...register(`rows.${index}.dateReceived`)} />
                        {rowErrors?.dateReceived && <p className="text-[10px] text-red-500">{rowErrors.dateReceived.message}</p>}
                      </div>

                      {/* All Received Radio */}
                      <div className="space-y-2 border border-slate-100 p-2.5 rounded-lg bg-slate-50/20 col-span-1 md:col-span-2">
                        <Label className="text-xs font-medium block">All Received?</Label>
                        <div className="flex gap-4 mt-1.5">
                          {["Yes", "No", "Pending"].map((opt) => (
                            <label key={opt} className="flex items-center gap-1.5 text-xs cursor-pointer">
                              <input
                                type="radio"
                                value={opt}
                                {...register(`rows.${index}.allReceived`)}
                                className="h-3.5 w-3.5 text-primary border-slate-300"
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Issues */}
                    <div className="space-y-1">
                      <Label className="text-xs">
                        Any Issues {issuesRequired && <span className="text-red-500">*</span>}
                      </Label>
                      <Input
                        placeholder={issuesRequired ? "Describe missing items/issues (required)." : "e.g. 2 aprons missing"}
                        {...register(`rows.${index}.issues`)}
                        className={issuesRequired && !watchedRows[index]?.issues ? "border-red-300 focus-visible:ring-red-400" : ""}
                      />
                      {rowErrors?.issues && <p className="text-[10px] text-red-500 font-medium">{rowErrors.issues.message}</p>}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Totals Row */}
            <div className="border-t border-slate-100 pt-4 mt-2">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50 p-4 rounded-lg border border-slate-100">
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Current Session Totals</span>
                <div className="grid grid-cols-3 gap-4 w-full sm:w-auto sm:flex sm:items-center">
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase tracking-wider text-slate-500">Kitchen Towel Total</Label>
                    <Input 
                      type="text" 
                      value={currentTotals.towels} 
                      readOnly 
                      disabled
                      className="bg-slate-100 border-slate-200 text-slate-700 font-bold text-center h-8 text-xs min-w-[80px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase tracking-wider text-slate-500">Apron Total</Label>
                    <Input 
                      type="text" 
                      value={currentTotals.aprons} 
                      readOnly 
                      disabled
                      className="bg-slate-100 border-slate-200 text-slate-700 font-bold text-center h-8 text-xs min-w-[80px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase tracking-wider text-slate-500">Front Cloth Total</Label>
                    <Input 
                      type="text" 
                      value={currentTotals.cloth} 
                      readOnly 
                      disabled
                      className="bg-slate-100 border-slate-200 text-slate-700 font-bold text-center h-8 text-xs min-w-[80px]"
                    />
                  </div>
                </div>
              </div>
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

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-800">Previous Submissions</h3>
        <DataTable data={history} columns={columns} searchable={true} searchKeys={["date_sent", "all_received"]} emptyMessage="No previous submissions found for this branch." />
      </div>
    </div>
  )
}
