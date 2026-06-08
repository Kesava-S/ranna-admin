"use client"

import { useState } from "react"
import Link from "next/link"
import { useStores, Store } from "@/hooks/useStores"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Store as StoreIcon, MapPin, Settings } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { StoreModal } from "@/components/stores/StoreModal"

export default function ManageStoresPage() {
  const { stores, loading, refetch } = useStores()
  const { user } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingStore, setEditingStore] = useState<Store | null>(null)

  const handleAddStore = () => {
    setEditingStore(null)
    setModalOpen(true)
  }

  const handleEditStore = (store: Store) => {
    setEditingStore(store)
    setModalOpen(true)
  }

  return (
    <div>
      <PageHeader title="Manage Store Configuration" description="Add, edit, or configure the details and personnel for your stores.">
        {user?.role !== "staff" && (
          <Button onClick={handleAddStore}>
            <Plus className="h-4 w-4 mr-2" /> Add Store
          </Button>
        )}
      </PageHeader>

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : stores.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card">
          <StoreIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">No stores found</h3>
          <p className="text-sm text-muted-foreground mb-4">You haven't added any stores yet.</p>
          {user?.role !== "staff" && (
            <Button onClick={handleAddStore} variant="outline">
              <Plus className="h-4 w-4 mr-2" /> Add First Store
            </Button>
          )}
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Store</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Location</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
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
                      <div className="flex items-center justify-end gap-2">
                        {user?.role !== "staff" && (
                          <Button variant="ghost" size="sm" onClick={() => handleEditStore(store)}>
                            Quick Edit
                          </Button>
                        )}
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/stores/manage/${store.id}`}>
                            <Settings className="h-3.5 w-3.5 mr-1" /> Configure
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <StoreModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
        store={editingStore} 
        onSuccess={refetch} 
      />
    </div>
  )
}
