"use client"

import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"

export default function OnboardingPage() {
  const { staff } = useMockData()
  const { user } = useAuth()
  const visible = user?.role === "admin" ? staff : staff.filter(s => s.branch === user?.branch)

  return (
    <div>
      <PageHeader title="Onboarding" description="E.b — Staff onboarding progress tracking" />
      <div className="grid gap-4">
        {visible.map(s => (
          <div key={s.id} className="border rounded-lg p-4 bg-white flex items-center gap-4 flex-wrap">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <span className="font-semibold text-primary text-sm">{s.name.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium">{s.name}</p>
                <Badge variant="secondary" className="text-xs capitalize">{s.role}</Badge>
                <span className="text-xs text-muted-foreground">{s.branch} · Started {formatDate(s.start_date)}</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Onboarding completion</span>
                  <span>{s.onboarding_pct}%</span>
                </div>
                <Progress value={s.onboarding_pct} className="h-2" />
              </div>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p className="font-medium text-sm">{s.contract_type}</p>
              <p>Training: {s.training_completion}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
