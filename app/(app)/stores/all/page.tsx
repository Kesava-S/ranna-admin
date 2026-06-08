"use client"

import { useStores } from "@/hooks/useStores"
import { PageHeader } from "@/components/shared/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Store as StoreIcon, MapPin, Users } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"

export default function AllStoresPage() {
  const { stores, managers, loading } = useStores()

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Active": return "default"
      case "Inactive": return "secondary"
      case "Deactivated": return "destructive"
      default: return "outline"
    }
  }

  return (
    <div>
      <PageHeader title="All Stores" description="A complete list of all store branches and their active status." />

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : stores.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card">
          <StoreIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">No stores found</h3>
          <p className="text-sm text-muted-foreground mb-4">There are currently no stores in the system.</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Store Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Location</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Assigned Managers</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {stores.map((store) => {
                  const storeManagers = managers[store.name] || []

                  return (
                    <tr key={store.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StoreIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{store.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {store.location ? (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3 w-3" />
                            {store.location}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {storeManagers.length > 0 ? (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Users className="h-3.5 w-3.5 text-muted-foreground" />
                            {storeManagers.map(m => (
                              <Badge key={m.id} variant="secondary" className="text-xs font-normal px-1.5 py-0">
                                {m.full_name || m.email.split('@')[0]}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">None assigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Badge variant={getStatusBadgeVariant(store.status) as any}>
                          {store.status}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
