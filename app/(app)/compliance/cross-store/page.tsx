"use client"

import { useEffect, useMemo } from "react"
import { useAggregatedExpiries } from "@/hooks/useAggregatedExpiries"
import { useBranch } from "@/hooks/useBranch"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { ShieldCheck, ShieldAlert, Store, AlertTriangle, CheckCircle, Clock } from "lucide-react"

export default function CrossStoreStatusPage() {
  const { data, loading, fetchExpiries } = useAggregatedExpiries()
  const { branches } = useBranch()

  useEffect(() => {
    fetchExpiries()
  }, [fetchExpiries])

  // Aggregate stats per branch
  const branchStats = useMemo(() => {
    const stats = branches.map(b => {
      // Filter items specifically for this branch
      const branchItems = data.filter(item => item.branch === b.name)
      
      const total = branchItems.length
      const expired = branchItems.filter(i => i.status === 'expired').length
      const expiring = branchItems.filter(i => i.status === 'expiring').length
      const valid = branchItems.filter(i => i.status === 'valid').length

      // Health Score: 100% minus (expired * weighted) ... let's just do % of items that are NOT expired
      const complianceScore = total > 0 ? Math.round(((total - expired) / total) * 100) : 100

      // Get the top 3 items needing attention
      const urgentItems = branchItems
        .filter(i => i.status === 'expired' || i.status === 'expiring')
        .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime())
        .slice(0, 3)

      return {
        name: b.name,
        total,
        expired,
        expiring,
        valid,
        complianceScore,
        urgentItems
      }
    })

    // Sort by lowest compliance score first
    return stats.sort((a, b) => a.complianceScore - b.complianceScore)
  }, [data, branches])

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Cross-Store Compliance" 
        description="Health scorecard of compliance status across all locations." 
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-4"><TableSkeleton rows={4} columns={2} /></Card>
          <Card className="p-4"><TableSkeleton rows={4} columns={2} /></Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {branchStats.map(stat => (
            <Card key={stat.name} className={`overflow-hidden border-t-4 ${stat.complianceScore < 80 ? 'border-t-red-500' : stat.complianceScore < 100 ? 'border-t-amber-500' : 'border-t-green-500'}`}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="capitalize flex items-center gap-2">
                  <Store className="h-5 w-5 text-muted-foreground" />
                  {stat.name}
                </CardTitle>
                <div className={`text-2xl font-bold ${stat.complianceScore < 80 ? 'text-red-600' : stat.complianceScore < 100 ? 'text-amber-600' : 'text-green-600'}`}>
                  {stat.complianceScore}%
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div className="flex gap-4 text-sm">
                  <div className="flex-1 bg-red-50 rounded-md p-2 border border-red-100 flex flex-col items-center">
                    <AlertTriangle className="h-4 w-4 text-red-500 mb-1" />
                    <span className="font-bold text-red-700">{stat.expired}</span>
                    <span className="text-xs text-red-600/80">Expired</span>
                  </div>
                  <div className="flex-1 bg-amber-50 rounded-md p-2 border border-amber-100 flex flex-col items-center">
                    <Clock className="h-4 w-4 text-amber-500 mb-1" />
                    <span className="font-bold text-amber-700">{stat.expiring}</span>
                    <span className="text-xs text-amber-600/80">Expiring</span>
                  </div>
                  <div className="flex-1 bg-green-50 rounded-md p-2 border border-green-100 flex flex-col items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mb-1" />
                    <span className="font-bold text-green-700">{stat.valid}</span>
                    <span className="text-xs text-green-600/80">Valid</span>
                  </div>
                </div>

                {stat.total === 0 ? (
                  <div className="text-center text-sm text-muted-foreground py-4">
                    No compliance data tracked yet.
                  </div>
                ) : (
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">Attention Required</h4>
                    {stat.urgentItems.length > 0 ? (
                      <ul className="space-y-2">
                        {stat.urgentItems.map(item => (
                          <li key={item.id} className="text-sm flex justify-between items-center bg-muted/30 p-2 rounded">
                            <span className="truncate pr-4 max-w-[200px]" title={item.title}>
                              {item.title}
                            </span>
                            <span className={`text-xs whitespace-nowrap font-medium ${item.status === 'expired' ? 'text-red-600' : 'text-amber-600'}`}>
                              {new Date(item.expiry_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </li>
                        ))}
                        {stat.expired + stat.expiring > 3 && (
                          <li className="text-xs text-center text-muted-foreground pt-1">
                            + {stat.expired + stat.expiring - 3} more items...
                          </li>
                        )}
                      </ul>
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                        <ShieldCheck className="h-4 w-4" /> All compliance items are up to date!
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
