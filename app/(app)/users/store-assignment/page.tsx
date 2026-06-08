"use client"

import { useState } from "react"
import { useUsers } from "@/hooks/useUsers"
import { useStores } from "@/hooks/useStores"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Store, User, Shield } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"

export default function StoreAssignmentPage() {
  const { users, loading: usersLoading, updateUserProfile } = useUsers()
  const { stores, loading: storesLoading } = useStores()
  const { user: currentUser } = useAuth()

  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const handleBranchChange = async (userId: string, newBranch: string) => {
    if (currentUser?.role !== "admin") return // Only admins can reassign in this UI
    
    setUpdatingId(userId)
    try {
      const branchVal = newBranch === "none" ? null : newBranch
      await updateUserProfile(userId, { branch: branchVal })
    } catch (err) {
      console.error("Failed to reassign store:", err)
    } finally {
      setUpdatingId(null)
    }
  }

  const loading = usersLoading || storesLoading

  return (
    <div>
      <PageHeader 
        title="Store Assignment" 
        description="Quickly assign or reassign staff members and managers to specific store branches." 
      />

      {loading ? (
        <TableSkeleton rows={8} columns={4} />
      ) : users.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card">
          <User className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">No users found</h3>
          <p className="text-sm text-muted-foreground mb-4">You don't have any users in the system to assign.</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Staff Member</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Current Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Current Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Assigned Store</th>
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
                      <Badge variant="outline" className="capitalize">
                        <Shield className="h-3 w-3 mr-1" />
                        {profile.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {profile.is_active !== false ? (
                        <span className="text-emerald-500 font-medium text-xs">Active</span>
                      ) : (
                        <span className="text-red-500 font-medium text-xs">Deactivated</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end">
                        <Select 
                          disabled={currentUser?.role !== "admin" || updatingId === profile.user_id}
                          value={profile.branch || "none"} 
                          onValueChange={(val) => handleBranchChange(profile.user_id, val)}
                        >
                          <SelectTrigger className={`w-[200px] h-8 text-xs ${updatingId === profile.user_id ? 'opacity-50' : ''}`}>
                            <div className="flex items-center gap-2 truncate">
                              <Store className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                              <span className="truncate">
                                {profile.branch || "No Store Assigned"}
                              </span>
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none" className="text-xs italic text-muted-foreground">
                              No specific store
                            </SelectItem>
                            {stores.map(store => (
                              <SelectItem key={store.id} value={store.name} className="text-xs">
                                {store.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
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
