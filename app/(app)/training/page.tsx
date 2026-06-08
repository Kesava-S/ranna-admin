"use client"

import { useEffect, useState } from "react"
import { useTraining } from "@/hooks/useTraining"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Search, GraduationCap, CheckCircle2, Clock, AlertTriangle, User } from "lucide-react"

export default function TrainingDashboardPage() {
  const { user } = useAuth()
  const { userTrainings, loading, fetchUserTrainings } = useTraining()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [branchFilter, setBranchFilter] = useState("all")

  useEffect(() => {
    fetchUserTrainings(true) // true to fetch all stores
  }, [fetchUserTrainings])

  const isExpired = (expires_at: string | null) => {
    if (!expires_at) return false
    return new Date(expires_at) < new Date()
  }

  const filteredTrainings = userTrainings.filter(t => {
    const matchesSearch = 
      t.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      t.profiles?.email.toLowerCase().includes(search.toLowerCase()) ||
      t.training_modules?.title.toLowerCase().includes(search.toLowerCase())
      
    const isTExpired = isExpired(t.expires_at)
    const matchesStatus = 
      statusFilter === "all" ? true :
      statusFilter === "expired" ? isTExpired :
      statusFilter === "completed" ? (t.status === 'completed' && !isTExpired) :
      t.status === statusFilter
      
    const matchesBranch = branchFilter === "all" || t.profiles?.branch === branchFilter

    return matchesSearch && matchesStatus && matchesBranch
  })

  // Metrics
  const totalAssigned = userTrainings.length
  const totalCompleted = userTrainings.filter(t => t.status === 'completed').length
  const totalExpired = userTrainings.filter(t => isExpired(t.expires_at)).length
  const totalPending = userTrainings.filter(t => t.status === 'pending').length

  // Unique branches for filter
  const branches = Array.from(new Set(userTrainings.map(t => t.profiles?.branch).filter(Boolean))) as string[]

  return (
    <div className="space-y-6">
      <PageHeader 
        title={user?.role === 'admin' ? "Training Completion (All Stores)" : "My Training Modules"}
        description="Monitor staff compliance and training progress." 
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Assigned</p>
              <h3 className="text-2xl font-bold">{totalAssigned}</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Completed</p>
              <h3 className="text-2xl font-bold">{totalCompleted}</h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Pending</p>
              <h3 className="text-2xl font-bold">{totalPending}</h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-lg">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Expired</p>
              <h3 className="text-2xl font-bold">{totalExpired}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between bg-muted/5">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search staff or modules..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>

            {user?.role === 'admin' && (
              <Select value={branchFilter} onValueChange={setBranchFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {branches.map(b => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Staff Member</th>
                  <th className="px-6 py-3 font-medium">Training Module</th>
                  <th className="px-6 py-3 font-medium">Assigned</th>
                  <th className="px-6 py-3 font-medium">Due Date</th>
                  <th className="px-6 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredTrainings.map((t) => {
                  const expired = isExpired(t.expires_at)
                  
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
                        {t.training_modules?.is_certified && (
                          <Badge variant="outline" className="text-[10px] mt-1 bg-blue-500/5 text-blue-500 border-blue-500/20">Certified</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {new Date(t.assigned_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {t.due_date ? new Date(t.due_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {expired ? (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-600">Expired</Badge>
                        ) : t.status === 'completed' ? (
                          <Badge variant="default" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-600">Completed</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 hover:text-amber-600">Pending</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
                
                {filteredTrainings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No training records found matching your filters.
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
