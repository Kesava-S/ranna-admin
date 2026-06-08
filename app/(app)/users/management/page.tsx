"use client"

import { useState } from "react"
import { useUsers } from "@/hooks/useUsers"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Profile } from "@/hooks/useStores"
import { UserModal } from "@/components/users/UserModal"
import { Plus, User, Shield, Store, MoreHorizontal, Edit, UserX } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export default function UserManagementPage() {
  const { users, loading, refetch, updateUserProfile } = useUsers()
  const { user: currentUser } = useAuth()
  
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<Profile | null>(null)

  const handleAddUser = () => {
    setEditingUser(null)
    setModalOpen(true)
  }

  const handleEditUser = (user: Profile) => {
    setEditingUser(user)
    setModalOpen(true)
  }

  const handleToggleActive = async (user: Profile) => {
    try {
      await updateUserProfile(user.user_id, { is_active: !user.is_active })
    } catch (err) {
      console.error("Failed to toggle user status:", err)
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role?.toLowerCase()) {
      case "admin": return "default"
      case "manager": return "secondary"
      case "staff": return "outline"
      default: return "outline"
    }
  }

  return (
    <div>
      <PageHeader title="User Management" description="Create, edit, and deactivate staff accounts across the organization.">
        {currentUser?.role === "admin" && (
          <Button onClick={handleAddUser}>
            <Plus className="h-4 w-4 mr-2" /> Add User
          </Button>
        )}
      </PageHeader>

      {loading ? (
        <TableSkeleton rows={8} columns={5} />
      ) : users.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card">
          <User className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">No users found</h3>
          <p className="text-sm text-muted-foreground mb-4">You don't have any users in the system.</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Branch</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((profile) => (
                  <tr key={profile.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-xs shrink-0">
                          {profile.full_name?.charAt(0).toUpperCase() || profile.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{profile.full_name || "Unnamed User"}</p>
                          <p className="text-xs text-muted-foreground">{profile.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getRoleBadgeVariant(profile.role)} className="capitalize">
                        <Shield className="h-3 w-3 mr-1" />
                        {profile.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {profile.branch ? (
                        <div className="flex items-center gap-1.5">
                          <Store className="h-3.5 w-3.5" />
                          {profile.branch}
                        </div>
                      ) : (
                        <span className="text-xs italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {profile.is_active !== false ? (
                        <Badge variant="outline" className="text-emerald-500 border-emerald-200 bg-emerald-50">Active</Badge>
                      ) : (
                        <Badge variant="outline" className="text-red-500 border-red-200 bg-red-50">Deactivated</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEditUser(profile)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit Profile
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleToggleActive(profile)}
                            className={profile.is_active !== false ? "text-red-600 focus:text-red-600" : "text-emerald-600 focus:text-emerald-600"}
                          >
                            <UserX className="mr-2 h-4 w-4" /> 
                            {profile.is_active !== false ? "Deactivate Account" : "Reactivate Account"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UserModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
        user={editingUser} 
        onSuccess={refetch} 
      />
    </div>
  )
}
