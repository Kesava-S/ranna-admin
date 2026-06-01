"use client"

import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"

const DOC_COLS = ["job_ad", "job_desc", "interview_qs", "offer_letter", "application_form"] as const
const DOC_LABELS: Record<typeof DOC_COLS[number], string> = {
  job_ad:           "Job Ad",
  job_desc:         "Job Description",
  interview_qs:     "Interview Questions",
  offer_letter:     "Offer Letter",
  application_form: "Application Form",
}

export default function JobRolesPage() {
  const { jobRoles } = useMockData()
  return (
    <div>
      <PageHeader title="Job Roles & Descriptions" description="E.b — 16 roles with associated HR documents" />
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Role</th>
                {DOC_COLS.map(k => (
                  <th key={k} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">{DOC_LABELS[k]}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {jobRoles.map(role => (
                <tr key={role.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium whitespace-nowrap">{role.title}</td>
                  {DOC_COLS.map(k => (
                    <td key={k} className="px-4 py-3">
                      <StatusBadge status={role[k] as string} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
