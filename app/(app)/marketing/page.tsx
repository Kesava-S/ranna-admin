import { Megaphone, Clock } from "lucide-react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"

export default function MarketingPage() {
  return (
    <div>
      <PageHeader title="G — Marketing" description="Marketing and promotions module" />
      <Card className="max-w-md mx-auto mt-12">
        <CardContent className="p-12 text-center space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-purple-100 flex items-center justify-center">
            <Clock className="h-8 w-8 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold">Coming Soon</h2>
          <p className="text-muted-foreground text-sm">
            The Marketing module is under development. It will include campaign management,
            social media calendar, promotion planning, and brand asset management.
          </p>
          <div className="inline-flex items-center gap-2 bg-purple-50 text-purple-700 px-4 py-2 rounded-full text-sm font-medium">
            <Megaphone className="h-4 w-4" />
            Marketing Module — Q4 2026
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
