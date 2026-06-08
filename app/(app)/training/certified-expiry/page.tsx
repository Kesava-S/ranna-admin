"use client"

import { useEffect } from "react"
import { useTraining } from "@/hooks/useTraining"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { User, ShieldAlert, CheckCircle } from "lucide-react"

export default function CertifiedExpiryPage() {
  const { userTrainings, loading, fetchUserTrainings } = useTraining()

  useEffect(() => {
    fetchUserTrainings(true) // Fetch all for admin
  }, [fetchUserTrainings])

  // Filter only certified trainings that are completed and have an expiry date
  const certifiedTrainings = userTrainings.filter(t => 
    t.training_modules?.is_certified && 
    t.status === 'completed' && 
    t.expires_at
  )

  const isExpired = (expires_at: string) => new Date(expires_at) < new Date()
  
  const isExpiringSoon = (expires_at: string) => {
    const today = new Date()
    const exp = new Date(expires_at)
    if (exp < today) return false // Already expired
    
    const diffTime = Math.abs(exp.getTime() - today.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays <= 30 // Expiring within 30 days
  }

  const sortedTrainings = [...certifiedTrainings].sort((a, b) => {
    return new Date(a.expires_at!).getTime() - new Date(b.expires_at!).getTime()
  })

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Certified Training Expiry" 
        description="Track and manage upcoming certificate expirations to maintain compliance." 
      />

      <Card>
        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={4} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Staff Member</th>
                  <th className="px-6 py-3 font-medium">Certificate</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
                  <th className="px-6 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sortedTrainings.map((t) => {
                  const expired = isExpired(t.expires_at!)
                  const expiringSoon = isExpiringSoon(t.expires_at!)
                  
                  return (
                    <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                            <User className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{t.profiles?.full_name || t.profiles?.email}</p>
                            <p className="text-xs text-muted-foreground capitalize">{t.profiles?.branch || 'Unassigned'} • {t.profiles?.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{t.training_modules?.title}</p>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {new Date(t.expires_at!).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {expired ? (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-600">
                            <ShieldAlert className="h-3 w-3 mr-1" /> Expired
                          </Badge>
                        ) : expiringSoon ? (
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 hover:text-amber-600">
                            <ShieldAlert className="h-3 w-3 mr-1" /> Expiring Soon
                          </Badge>
                        ) : (
                          <Badge variant="default" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-600">
                            <CheckCircle className="h-3 w-3 mr-1" /> Valid
                          </Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
                
                {sortedTrainings.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      No certified training records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
