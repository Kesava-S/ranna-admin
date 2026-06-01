import { DollarSign, Clock } from "lucide-react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"

export default function FinancePage() {
  return (
    <div>
      <PageHeader title="F — Finance" description="Financial management module" />
      <Card className="max-w-md mx-auto mt-12">
        <CardContent className="p-12 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
            <Clock className="h-8 w-8 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold">Coming Soon</h2>
          <p className="text-muted-foreground text-sm">
            The Finance module is currently under development. It will include P&L reports,
            payroll tracking, invoice management, and financial dashboards.
          </p>
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
            <DollarSign className="h-4 w-4" />
            Finance Module — Q3 2026
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
