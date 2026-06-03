"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { LogFormWrapper } from "@/components/forms/LogFormWrapper"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { todayISO } from "@/lib/utils"

const schema = z.object({
  staff_name: z.string().min(2),
  date: z.string().min(1),
  time_in: z.string().min(1),
  time_out: z.string().optional(),
})
type F = z.infer<typeof schema>

const SAMPLE = [
  { staff_name: "Aisha Rahman",   date: "2026-05-28", time_in: "16:00", time_out: "22:30" },
  { staff_name: "James Okafor",   date: "2026-05-28", time_in: "17:00", time_out: "23:00" },
  { staff_name: "Priya Sharma",   date: "2026-05-29", time_in: "15:45", time_out: "22:00" },
  { staff_name: "Mohammed Ali",   date: "2026-05-29", time_in: "16:30", time_out: "23:15" },
  { staff_name: "Sofia Mensah",   date: "2026-05-30", time_in: "16:00", time_out: "22:45" },
]

export default function SignInOutPage() {
  const { addLog } = useMockData()
  const { user } = useAuth()
  const [sub, setSub] = useState(false)
  const { register, handleSubmit, reset } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO() },
  })

  const onSubmit = async (data: F) => {
    setSub(true)
    await new Promise(r => setTimeout(r, 500))
    addLog({ branch: user?.branch ?? "Dalston", form_type: "Staff Sign In/Out", submitted_by: user?.name ?? "", date: data.date, data })
    toast.success("Sign in/out log submitted")
    reset({ date: todayISO() })
    setSub(false)
  }

  return (
    <div>
      <PageHeader title="Staff Sign In / Out" description="Front Staff Logs" />
      <LogFormWrapper title="Staff Sign In / Out" formType="Staff Sign In/Out" onSubmit={() => handleSubmit(onSubmit)()} submitting={sub}>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Staff Name</Label>
            <Input {...register("staff_name")} placeholder="Full name" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label>Date</Label>
              <Input type="date" {...register("date")} />
            </div>
            <div className="space-y-1">
              <Label>Time In</Label>
              <Input type="time" {...register("time_in")} />
            </div>
            <div className="space-y-1">
              <Label>Time Out (optional)</Label>
              <Input type="time" {...register("time_out")} />
            </div>
          </div>
        </div>
      </LogFormWrapper>

      <div className="mt-8 max-w-2xl">
        <h3 className="text-sm font-semibold mb-3">Recent Entries</h3>
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-2 font-medium">Staff Name</th>
                <th className="text-left px-4 py-2 font-medium">Date</th>
                <th className="text-left px-4 py-2 font-medium">Time In</th>
                <th className="text-left px-4 py-2 font-medium">Time Out</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {SAMPLE.map((row, i) => (
                <tr key={i} className="hover:bg-muted/30">
                  <td className="px-4 py-2">{row.staff_name}</td>
                  <td className="px-4 py-2">{row.date}</td>
                  <td className="px-4 py-2">{row.time_in}</td>
                  <td className="px-4 py-2">{row.time_out}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
