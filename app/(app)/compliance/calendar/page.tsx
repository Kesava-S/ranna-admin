"use client"

import { useEffect, useState, useMemo } from "react"
import { useAggregatedExpiries, ExpiryItem } from "@/hooks/useAggregatedExpiries"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Calendar as CalendarIcon, AlertTriangle, CheckCircle, Clock, ShieldAlert, FileText, Car, Home, Zap, GraduationCap, Scale, Store } from "lucide-react"

export default function ComplianceCalendarPage() {
  const { data, loading, fetchExpiries } = useAggregatedExpiries()

  useEffect(() => {
    fetchExpiries()
  }, [fetchExpiries])

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'document': return <FileText className="h-4 w-4" />
      case 'training': return <GraduationCap className="h-4 w-4" />
      case 'vehicle': return <Car className="h-4 w-4" />
      case 'lease': return <Home className="h-4 w-4" />
      case 'utility': return <Zap className="h-4 w-4" />
      case 'licence': return <ShieldAlert className="h-4 w-4" />
      case 'policy': return <Scale className="h-4 w-4" />
      default: return <AlertTriangle className="h-4 w-4" />
    }
  }

  // Group items by Month and Year
  const groupedData = useMemo(() => {
    const groups: Record<string, ExpiryItem[]> = {}
    
    // Sort chronologically
    const sorted = [...data].sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime())

    sorted.forEach(item => {
      const date = new Date(item.expiry_date)
      const key = date.toLocaleString('default', { month: 'long', year: 'numeric' })
      if (!groups[key]) groups[key] = []
      groups[key].push(item)
    })

    return groups
  }, [data])

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Compliance Calendar" 
        description="A month-by-month chronological view of upcoming compliance renewals." 
      />

      {loading ? (
        <div className="space-y-6">
          <Card className="p-4"><TableSkeleton rows={3} columns={3} /></Card>
          <Card className="p-4"><TableSkeleton rows={2} columns={3} /></Card>
        </div>
      ) : Object.keys(groupedData).length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground flex flex-col items-center">
          <CalendarIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-lg font-medium text-foreground">No Upcoming Expiries</p>
          <p>You have no tracked compliance items.</p>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedData).map(([monthYear, items]) => {
            const isPast = new Date(items[0].expiry_date) < new Date() && items[0].status === 'expired'

            return (
              <Card key={monthYear} className={isPast ? "border-red-200 bg-red-50/30 overflow-hidden" : "overflow-hidden"}>
                <div className={`px-6 py-4 border-b flex items-center gap-2 ${isPast ? 'bg-red-50 text-red-700' : 'bg-muted/30'}`}>
                  <CalendarIcon className="h-5 w-5" />
                  <h3 className="text-lg font-semibold">{monthYear}</h3>
                  <Badge variant="secondary" className="ml-2">{items.length} item{items.length !== 1 ? 's' : ''}</Badge>
                </div>
                
                <div className="divide-y">
                  {items.map(item => (
                    <div key={item.id} className="p-4 sm:px-6 hover:bg-muted/10 transition-colors flex flex-col sm:flex-row sm:items-center gap-4">
                      
                      <div className="w-32 shrink-0">
                        <p className={`font-semibold ${item.status === 'expired' ? 'text-red-600' : item.status === 'expiring' ? 'text-amber-600' : ''}`}>
                          {new Date(item.expiry_date).getDate()} {new Date(item.expiry_date).toLocaleString('default', { month: 'short' })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.status === 'expired' ? 'Expired' : item.status === 'expiring' ? 'Expiring Soon' : 'Valid'}
                        </p>
                      </div>

                      <div className="flex-1 flex items-start gap-3">
                        <div className={`mt-1 h-8 w-8 rounded bg-primary/10 flex items-center justify-center shrink-0 ${item.status === 'expired' ? 'bg-red-100 text-red-600' : 'text-primary'}`}>
                          {getSourceIcon(item.source)}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{item.title}</p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-muted-foreground">
                            <span className="capitalize">{item.category}</span>
                            
                            {item.branch ? (
                              <span className="flex items-center gap-1 capitalize">
                                <Store className="h-3 w-3" /> {item.branch}
                              </span>
                            ) : (
                              <span className="bg-muted px-1.5 py-0.5 rounded text-xs">Company-wide</span>
                            )}

                            {item.owner && (
                              <span>Assignee: {item.owner}</span>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
