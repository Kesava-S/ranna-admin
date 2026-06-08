"use client"

import { useEffect, useState } from "react"
import { useAggregatedExpiries } from "@/hooks/useAggregatedExpiries"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { Search, AlertTriangle, CheckCircle, Clock, ShieldAlert, FileText, Car, Home, Zap, GraduationCap, Scale, Store } from "lucide-react"

export default function RenewalTrackerPage() {
  const { data, loading, fetchExpiries } = useAggregatedExpiries()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [filterSource, setFilterSource] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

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

  const getStatusBadge = (status: string) => {
    if (status === 'expired') return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" /> Expired</Badge>
    if (status === 'expiring') return <Badge variant="warning" className="gap-1"><Clock className="h-3 w-3" /> Expiring Soon</Badge>
    return <Badge variant="success" className="gap-1"><CheckCircle className="h-3 w-3" /> Valid</Badge>
  }

  const filteredData = data.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (item.owner && item.owner.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesSource = filterSource === 'all' || item.source === filterSource
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus
    return matchesSearch && matchesSource && matchesStatus
  })

  // Calculate summaries
  const expiredCount = data.filter(d => d.status === 'expired').length
  const expiringCount = data.filter(d => d.status === 'expiring').length

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Certificate & Renewal Tracker" 
        description="A master chronological list of all expiring compliance items across the business." 
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-red-50 border-red-200">
          <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-red-600">Action Required</p>
            <p className="text-2xl font-bold text-red-700">{expiredCount} <span className="text-sm font-medium text-red-600/80">items expired</span></p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4 bg-amber-50 border-amber-200">
          <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-amber-600">Upcoming (90 days)</p>
            <p className="text-2xl font-bold text-amber-700">{expiringCount} <span className="text-sm font-medium text-amber-600/80">items expiring</span></p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4 bg-green-50 border-green-200">
          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-green-600">Tracked Total</p>
            <p className="text-2xl font-bold text-green-700">{data.length} <span className="text-sm font-medium text-green-600/80">compliance items</span></p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-4 border-b flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by title or person..." 
              className="pl-8" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterSource} onValueChange={setFilterSource}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="document">Documents</SelectItem>
              <SelectItem value="training">Training</SelectItem>
              <SelectItem value="vehicle">Vehicles</SelectItem>
              <SelectItem value="lease">Leases</SelectItem>
              <SelectItem value="utility">Utilities</SelectItem>
              <SelectItem value="licence">Licences</SelectItem>
              <SelectItem value="policy">Policies</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="expiring">Expiring Soon</SelectItem>
              <SelectItem value="valid">Valid</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="p-4"><TableSkeleton rows={5} columns={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Expiry Date</th>
                  <th className="px-6 py-3 font-medium">Item Details</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Store / Person</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredData.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      {getStatusBadge(row.status)}
                    </td>
                    <td className="px-6 py-4 font-medium">
                      <span className={row.status === 'expired' ? 'text-red-600' : row.status === 'expiring' ? 'text-amber-600' : ''}>
                        {new Date(row.expiry_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">{row.title}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        {getSourceIcon(row.source)}
                        <span className="capitalize">{row.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {row.branch ? (
                        <div className="flex items-center gap-1.5 capitalize mb-1">
                          <Store className="h-3 w-3 text-muted-foreground" />
                          <span>{row.branch}</span>
                        </div>
                      ) : (
                        <Badge variant="secondary" className="mb-1 text-xs">Company-wide</Badge>
                      )}
                      {row.owner && (
                        <p className="text-xs text-muted-foreground">{row.owner}</p>
                      )}
                    </td>
                  </tr>
                ))}
                
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                      No expiring items match your criteria.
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
