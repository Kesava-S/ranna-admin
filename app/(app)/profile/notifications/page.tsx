"use client"

import { usePreferences } from "@/hooks/usePreferences"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Bell, Mail, Smartphone, Store, CalendarClock } from "lucide-react"
import { TableSkeleton } from "@/components/shared/TableSkeleton"

export default function NotificationPreferencesPage() {
  const { preferences, loading, updatePreferences } = usePreferences()

  if (loading) {
    return (
      <div className="max-w-3xl space-y-6">
        <PageHeader title="Notification Preferences" description="Loading your settings..." />
        <TableSkeleton rows={4} columns={1} />
      </div>
    )
  }

  if (!preferences) return null

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader 
        title="Notification Preferences" 
        description="Choose how and when you want to be alerted about system activities." 
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-muted-foreground" />
            Alert Methods
          </CardTitle>
          <CardDescription>Configure which channels you receive notifications on.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-primary/10 p-2 rounded-lg text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Email Alerts</Label>
                <p className="text-sm text-muted-foreground">Receive critical alerts directly to your registered email address.</p>
              </div>
            </div>
            <Switch 
              checked={preferences.email_alerts} 
              onCheckedChange={v => updatePreferences({ email_alerts: v })} 
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-primary/10 p-2 rounded-lg text-primary">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive browser push notifications when you are actively using the application.</p>
              </div>
            </div>
            <Switch 
              checked={preferences.push_notifications} 
              onCheckedChange={v => updatePreferences({ push_notifications: v })} 
            />
          </div>

        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Alerts</CardTitle>
          <CardDescription>Choose specific events you wish to be notified about.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-muted p-2 rounded-lg text-muted-foreground">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Weekly Summary</Label>
                <p className="text-sm text-muted-foreground">Get a brief email summary of your assigned store's performance every Monday morning.</p>
              </div>
            </div>
            <Switch 
              checked={preferences.weekly_summary} 
              onCheckedChange={v => updatePreferences({ weekly_summary: v })} 
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-muted p-2 rounded-lg text-muted-foreground">
                <Store className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">New Store Alerts</Label>
                <p className="text-sm text-muted-foreground">Be notified immediately when a new store branch is added to the system.</p>
              </div>
            </div>
            <Switch 
              checked={preferences.new_store_alerts} 
              onCheckedChange={v => updatePreferences({ new_store_alerts: v })} 
            />
          </div>

        </CardContent>
      </Card>
    </div>
  )
}
