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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { todayISO } from "@/lib/utils"

const incidentSchema = z.object({ date: z.string(), person: z.string().min(2), type: z.string().min(1), description: z.string().min(5), action_taken: z.string().min(2), reported_to: z.string().optional() })
const hazardSchema   = z.object({ date: z.string(), location: z.string().min(2), description: z.string().min(5), risk_level: z.string().min(1), action: z.string().min(2) })
const complaintSchema = z.object({ date: z.string(), customer_name: z.string().optional(), complaint: z.string().min(5), action_taken: z.string().min(2), resolved: z.string().min(1) })

export default function IncidentHazardComplaintPage() {
  const { addLog } = useMockData(); const { user } = useAuth()
  const [subI, setSubI] = useState(false); const [subH, setSubH] = useState(false); const [subC, setSubC] = useState(false)

  const iF = useForm<z.infer<typeof incidentSchema>>({ resolver: zodResolver(incidentSchema), defaultValues: { date: todayISO() } })
  const hF = useForm<z.infer<typeof hazardSchema>>({ resolver: zodResolver(hazardSchema), defaultValues: { date: todayISO() } })
  const cF = useForm<z.infer<typeof complaintSchema>>({ resolver: zodResolver(complaintSchema), defaultValues: { date: todayISO() } })

  const onI = iF.handleSubmit(async data => { setSubI(true); await new Promise(r=>setTimeout(r,500)); addLog({ branch: user?.branch??"Dalston", form_type:"Incident/Accident Log", submitted_by:user?.name??"", date:data.date, data }); toast.success("Incident log submitted"); iF.reset({ date: todayISO() }); setSubI(false) })
  const onH = hF.handleSubmit(async data => { setSubH(true); await new Promise(r=>setTimeout(r,500)); addLog({ branch: user?.branch??"Dalston", form_type:"Hazard Report", submitted_by:user?.name??"", date:data.date, data }); toast.success("Hazard report submitted"); hF.reset({ date: todayISO() }); setSubH(false) })
  const onC = cF.handleSubmit(async data => { setSubC(true); await new Promise(r=>setTimeout(r,500)); addLog({ branch: user?.branch??"Dalston", form_type:"Customer Complaint Log", submitted_by:user?.name??"", date:data.date, data }); toast.success("Complaint log submitted"); cF.reset({ date: todayISO() }); setSubC(false) })

  return (
    <div>
      <PageHeader title="Incident / Hazard / Complaint Logs" description="C.A — Compliance Logs" />
      <Tabs defaultValue="incident">
        <TabsList className="mb-4">
          <TabsTrigger value="incident">Accident & Incident</TabsTrigger>
          <TabsTrigger value="hazard">Hazard Report</TabsTrigger>
          <TabsTrigger value="complaint">Customer Complaint</TabsTrigger>
        </TabsList>

        <TabsContent value="incident">
          <LogFormWrapper title="Accident & Incident Report" formType="Incident/Accident Log" onSubmit={() => onI()} submitting={subI}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...iF.register("date")} /></div>
              <div className="space-y-1"><Label>Person Involved</Label><Input {...iF.register("person")} /></div>
              <div className="space-y-1"><Label>Type</Label><Select onValueChange={v => iF.setValue("type", v)}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="Minor Injury">Minor Injury</SelectItem><SelectItem value="Near Miss">Near Miss</SelectItem><SelectItem value="Dangerous Occurrence">Dangerous Occurrence</SelectItem><SelectItem value="Fire">Fire</SelectItem></SelectContent></Select></div>
              <div className="space-y-1"><Label>Reported To (optional)</Label><Input {...iF.register("reported_to")} /></div>
              <div className="space-y-1 col-span-2"><Label>Description</Label><Textarea {...iF.register("description")} rows={2} /></div>
              <div className="space-y-1 col-span-2"><Label>Action Taken</Label><Textarea {...iF.register("action_taken")} rows={2} /></div>
            </div>
          </LogFormWrapper>
        </TabsContent>

        <TabsContent value="hazard">
          <LogFormWrapper title="Hazard Report" formType="Hazard Report" onSubmit={() => onH()} submitting={subH}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...hF.register("date")} /></div>
              <div className="space-y-1"><Label>Location</Label><Input {...hF.register("location")} /></div>
              <div className="space-y-1"><Label>Risk Level</Label><Select onValueChange={v => hF.setValue("risk_level", v)}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="Low">Low</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="High">High</SelectItem></SelectContent></Select></div>
              <div className="space-y-1 col-span-2"><Label>Description</Label><Textarea {...hF.register("description")} rows={2} /></div>
              <div className="space-y-1 col-span-2"><Label>Action Taken</Label><Textarea {...hF.register("action")} rows={2} /></div>
            </div>
          </LogFormWrapper>
        </TabsContent>

        <TabsContent value="complaint">
          <LogFormWrapper title="Customer Complaint" formType="Customer Complaint Log" onSubmit={() => onC()} submitting={subC}>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" {...cF.register("date")} /></div>
              <div className="space-y-1"><Label>Customer Name (optional)</Label><Input {...cF.register("customer_name")} /></div>
              <div className="space-y-1"><Label>Resolved?</Label><Select onValueChange={v => cF.setValue("resolved", v)}><SelectTrigger><SelectValue placeholder="Yes / No" /></SelectTrigger><SelectContent><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No">No</SelectItem></SelectContent></Select></div>
              <div className="space-y-1 col-span-2"><Label>Complaint Details</Label><Textarea {...cF.register("complaint")} rows={2} /></div>
              <div className="space-y-1 col-span-2"><Label>Action Taken</Label><Textarea {...cF.register("action_taken")} rows={2} /></div>
            </div>
          </LogFormWrapper>
        </TabsContent>
      </Tabs>
    </div>
  )
}
