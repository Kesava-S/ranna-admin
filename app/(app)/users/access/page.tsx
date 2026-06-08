"use client"

import { useState } from "react"
import { useUsers } from "@/hooks/useUsers"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ShieldAlert, ShieldCheck } from "lucide-react"

const SECTIONS = [
  { id: "dashboard", name: "Dashboard" },
  { id: "stores", name: "Stores Module" },
  { id: "documents", name: "Document Vault" },
  { id: "business", name: "Business Information" },
  { id: "compliance", name: "Compliance & Safety" },
  { id: "hr", name: "HR & People" },
  { id: "rota", name: "Rota & Attendance" },
  { id: "stock", name: "Stock & Orders" },
  { id: "finance", name: "Finance" },
  { id: "marketing", name: "Marketing" },
  { id: "training", name: "Training" },
  { id: "users", name: "Users & Access" },
  { id: "reports", name: "Reports" },
]

export default function AccessLevelControlPage() {
  const { roles, permissions, setPermission } = useUsers()
  const { user: currentUser } = useAuth()
  
  const [selectedRole, setSelectedRole] = useState<string>("manager")

  const currentRoleObj = roles.find(r => r.name === selectedRole)
  const isAdminSelected = selectedRole === "admin"
  const isReadOnly = currentUser?.role !== "admin"

  const handleToggle = async (sectionId: string, type: 'view' | 'edit', checked: boolean) => {
    if (isAdminSelected || isReadOnly) return // Owners always have full access

    const existingPerm = permissions.find(p => p.role_name === selectedRole && p.section === sectionId)
    
    // If setting Edit to true, we must implicitly set View to true.
    // If setting View to false, we must implicitly set Edit to false.
    let newView = existingPerm?.can_view || false
    let newEdit = existingPerm?.can_edit || false

    if (type === 'view') {
      newView = checked
      if (!checked) newEdit = false
    } else {
      newEdit = checked
      if (checked) newView = true
    }

    try {
      await setPermission(selectedRole, sectionId, newView, newEdit)
    } catch (err) {
      console.error("Failed to update permission:", err)
    }
  }

  return (
    <div>
      <PageHeader 
        title="Access Level Control" 
        description="Define which sections of the application each role is allowed to view and modify." 
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Select Role</CardTitle>
              <CardDescription>Choose a role to configure its access permissions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map(r => (
                    <SelectItem key={r.name} value={r.name} className="capitalize">
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {currentRoleObj && (
                <div className="mt-4 p-3 bg-muted/50 rounded-lg border text-sm">
                  <div className="flex items-center gap-2 mb-1">
                    {currentRoleObj.is_system ? (
                      <Badge variant="secondary" className="text-[10px]">System Role</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] text-orange-500 border-orange-200 bg-orange-500/10">Custom Role</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-2">{currentRoleObj.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {isAdminSelected && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-start gap-3 text-emerald-600">
              <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold mb-1">Full Access</p>
                <p className="opacity-90 leading-tight">The 'admin' role is a system master role and inherently has full View and Edit access to all sections.</p>
              </div>
            </div>
          )}

          {isReadOnly && (
            <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-start gap-3 text-orange-600">
              <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold mb-1">Read Only</p>
                <p className="opacity-90 leading-tight">Only Owners can modify access levels. You are viewing these settings in read-only mode.</p>
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="capitalize">{selectedRole} Permissions</CardTitle>
                  <CardDescription>Configure access for specific application modules.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden bg-card divide-y">
                <div className="grid grid-cols-12 gap-4 p-4 bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                  <div className="col-span-6">Application Module</div>
                  <div className="col-span-3 text-center">Can View</div>
                  <div className="col-span-3 text-center">Can Edit</div>
                </div>

                {SECTIONS.map((section) => {
                  const perm = permissions.find(p => p.role_name === selectedRole && p.section === section.id)
                  
                  const canView = isAdminSelected ? true : (perm?.can_view || false)
                  const canEdit = isAdminSelected ? true : (perm?.can_edit || false)

                  return (
                    <div key={section.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-muted/10 transition-colors">
                      <div className="col-span-6 font-medium text-sm">
                        {section.name}
                      </div>
                      <div className="col-span-3 flex justify-center">
                        <Switch 
                          checked={canView} 
                          onCheckedChange={(checked) => handleToggle(section.id, 'view', checked)}
                          disabled={isAdminSelected || isReadOnly}
                        />
                      </div>
                      <div className="col-span-3 flex justify-center">
                        <Switch 
                          checked={canEdit} 
                          onCheckedChange={(checked) => handleToggle(section.id, 'edit', checked)}
                          disabled={isAdminSelected || isReadOnly}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
