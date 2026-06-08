"use client"

import { useState, use } from "react"
import { useRouter } from "next/navigation"
import { useStores } from "@/hooks/useStores"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StoreModal } from "@/components/stores/StoreModal"
import { ArrowLeft, MapPin, Building, Users } from "lucide-react"

export default function StoreConfigurationPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { user } = useAuth()
  const resolvedParams = use(params)
  const storeId = resolvedParams.id

  const { stores, managers: allManagers, loading, refetch: refetchStores } = useStores()

  const [modalOpen, setModalOpen] = useState(false)

  const store = stores.find(s => s.id === storeId)
  const managers = store ? (allManagers[store.name] || []) : []

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center text-muted-foreground">
        Loading store details...
      </div>
    )
  }

  if (!store) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4">
        <h2 className="text-xl font-semibold">Store not found</h2>
        <Button variant="outline" onClick={() => router.push("/stores/manage")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Store List
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/stores/manage")} className="text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Manage Stores
        </Button>
      </div>

      <PageHeader 
        title={store.name} 
        description={`Store Configuration Settings`}
      >
        <Badge variant={store.status === "Active" ? "default" : "secondary"} className="ml-2 text-sm">
          {store.status}
        </Badge>
      </PageHeader>

      <Tabs defaultValue="details" className="space-y-6">
        <TabsList>
          <TabsTrigger value="details" className="gap-2">
            <Building className="h-4 w-4" /> Details
          </TabsTrigger>
          <TabsTrigger value="personnel" className="gap-2">
            <Users className="h-4 w-4" /> Personnel
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
              <CardDescription>View and edit the basic information for this location.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Store Name</h4>
                  <p className="font-medium text-lg">{store.name}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Location / Address</h4>
                  <p className="font-medium flex items-center gap-1">
                    {store.location ? (
                      <><MapPin className="h-4 w-4 text-muted-foreground" /> {store.location}</>
                    ) : (
                      <span className="text-muted-foreground italic">Not specified</span>
                    )}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Current Status</h4>
                  <Badge variant={store.status === "Active" ? "default" : "secondary"}>{store.status}</Badge>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Created At</h4>
                  <p className="text-sm">{new Date(store.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              
              {user?.role !== "staff" && (
                <div className="pt-4 mt-4 border-t">
                  <Button onClick={() => setModalOpen(true)} variant="outline">
                    Edit Store Details
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personnel">
          <Card>
            <CardHeader>
              <CardTitle>Assigned Personnel</CardTitle>
              <CardDescription>Managers currently assigned to {store.name}.</CardDescription>
            </CardHeader>
            <CardContent>
              {managers.length === 0 ? (
                <div className="text-sm text-muted-foreground py-4 italic">No managers currently assigned.</div>
              ) : (
                <div className="space-y-3">
                  {managers.map(manager => (
                    <div key={manager.id} className="flex items-center justify-between p-3 border rounded-lg bg-card">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-xs">
                          {manager.full_name?.charAt(0).toUpperCase() || manager.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{manager.full_name || "Unnamed Manager"}</p>
                          <p className="text-xs text-muted-foreground">{manager.email}</p>
                        </div>
                      </div>
                      <Badge variant="outline">Manager</Badge>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground">
                  To assign a manager, edit their profile in the users section and set their branch to <strong>{store.name}</strong>.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      <StoreModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
        store={store} 
        onSuccess={refetchStores} 
      />
    </div>
  )
}
