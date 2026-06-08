"use client"

import { useState } from "react"
import { useUsers } from "@/hooks/useUsers"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RoleModal } from "@/components/users/RoleModal"
import { Plus, Shield, ShieldCheck, Trash2 } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"

export default function RoleConfigurationPage() {
  const { roles, loading, refetch, deleteRole } = useUsers()
  const { user: currentUser } = useAuth()
  
  const [modalOpen, setModalOpen] = useState(false)
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null)

  const handleDeleteConfirm = async () => {
    if (!roleToDelete) return
    try {
      await deleteRole(roleToDelete)
    } catch (err) {
      console.error("Failed to delete role:", err)
    } finally {
      setRoleToDelete(null)
    }
  }

  return (
    <div>
      <PageHeader title="Role Configuration" description="Define custom system roles for your organization.">
        {currentUser?.role === "admin" && (
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Create Custom Role
          </Button>
        )}
      </PageHeader>

      {loading ? (
        <TableSkeleton rows={4} columns={3} />
      ) : roles.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">No roles found</h3>
          <p className="text-sm text-muted-foreground mb-4">The system core roles are missing. Please contact support.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((role) => (
            <div key={role.name} className="border rounded-xl bg-card overflow-hidden flex flex-col">
              <div className="p-5 flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${role.is_system ? 'bg-primary/10 text-primary' : 'bg-orange-500/10 text-orange-500'}`}>
                      {role.is_system ? <ShieldCheck className="h-5 w-5" /> : <Shield className="h-5 w-5" />}
                    </div>
                    <h3 className="font-semibold text-lg capitalize">{role.name}</h3>
                  </div>
                  {role.is_system && (
                    <Badge variant="secondary" className="text-[10px]">System Role</Badge>
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground mb-4 min-h-[40px]">
                  {role.description || "No description provided."}
                </p>
                
              </div>
              <div className="bg-muted/30 px-5 py-3 border-t flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Created: {new Date(role.created_at).toLocaleDateString()}
                </span>
                
                {!role.is_system && currentUser?.role === "admin" && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 text-red-500 hover:text-red-600 hover:bg-red-500/10 px-2 -mr-2"
                    onClick={() => setRoleToDelete(role.name)}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <RoleModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
        onSuccess={refetch} 
      />

      <ConfirmDialog
        open={!!roleToDelete}
        onOpenChange={(open) => !open && setRoleToDelete(null)}
        title="Delete Custom Role"
        description={`Are you sure you want to delete the '${roleToDelete}' role? Users with this role may lose access to the system.`}
        confirmLabel="Delete Role"
        destructive
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
