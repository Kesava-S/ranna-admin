"use client"

import Link from "next/link"
import { useStores } from "@/hooks/useStores"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Store as StoreIcon, MapPin, ListTodo } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"

export default function OnboardingStoresPage() {
  const { stores, loading } = useStores()

  return (
    <div>
      <PageHeader title="New Store Onboarding" description="Select a store to view or update its onboarding checklist progress." />

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : stores.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card">
          <StoreIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">No stores found</h3>
          <p className="text-sm text-muted-foreground mb-4">Please add a store in the Manage Stores section first.</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Store Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Location</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {stores.map((store) => (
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
                      <Badge variant={store.status === "Active" ? "default" : "secondary"}>
                        {store.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/stores/onboarding/${store.id}`}>
                          <ListTodo className="h-3.5 w-3.5 mr-1" /> View Checklist
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
