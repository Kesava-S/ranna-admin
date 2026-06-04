"use client"

import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false)
  return (
    <div>
      <PageHeader title="Settings" description="Account and application settings" />
      <Card className="max-w-md">
        <CardHeader><CardTitle className="text-base">Account</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b">
            <span className="text-sm text-muted-foreground">Name</span>
            <span className="text-sm font-medium">{user?.name}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm font-medium">{user?.email}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b">
            <span className="text-sm text-muted-foreground">Role</span>
            <Badge variant="default" className="capitalize">{user?.role}</Badge>
          </div>
          {user?.branch && (
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-muted-foreground">Branch</span>
              <span className="text-sm font-medium">{user.branch}</span>
            </div>
          )}
          <div className="pt-2">
            <Button variant="destructive" size="sm" onClick={() => setConfirmLogoutOpen(true)}>Sign Out</Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmLogoutOpen}
        onOpenChange={setConfirmLogoutOpen}
        onConfirm={signOut}
        title="Confirm Logout"
        description="Are you sure you want to log out of Ranna Admin?"
        confirmLabel="Log Out"
        destructive
      />
    </div>
  )
}
