"use client"

import { useEffect, useState } from "react"
import { useTraining } from "@/hooks/useTraining"
import { useUsers } from "@/hooks/useUsers"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { User, CheckCircle2 } from "lucide-react"

export default function AssignTrainingPage() {
  const { modules, fetchModules, assignTraining } = useTraining()
  const { users: profiles, refetch: fetchAll } = useUsers()
  
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [selectedModule, setSelectedModule] = useState<string>("")
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [dueDate, setDueDate] = useState<string>("")

  useEffect(() => {
    fetchModules()
    fetchAll()
  }, [fetchModules, fetchAll])

  const handleSelectRole = (role: string) => {
    const roleUsers = profiles.filter(p => p.role === role).map(p => p.user_id)
    setSelectedUsers(prev => {
      const set = new Set([...prev, ...roleUsers])
      return Array.from(set)
    })
  }

  const toggleUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedModule || selectedUsers.length === 0) {
      setError("Please select a module and at least one user.")
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      await assignTraining(selectedModule, selectedUsers, dueDate || null)
      setSuccess(true)
      
      // Reset form
      setSelectedModule("")
      setSelectedUsers([])
      setDueDate("")
      
      setTimeout(() => setSuccess(false), 5000)
    } catch (err: any) {
      setError(err.message || "Failed to assign training")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader 
        title="Assign Training" 
        description="Select a module and assign it to individuals or entire roles." 
      />

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Training Assignment Details</CardTitle>
            <CardDescription>Configure the training requirement.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                {error}
              </div>
            )}
            
            {success && (
              <div className="p-3 text-sm text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded-md flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Training assigned successfully to {selectedUsers.length} staff members!
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="module">Training Module</Label>
                <Select value={selectedModule} onValueChange={setSelectedModule} required>
                  <SelectTrigger id="module">
                    <SelectValue placeholder="Select a course..." />
                  </SelectTrigger>
                  <SelectContent>
                    {modules.map(m => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.title} {m.is_certified && "(Certified)"}
                      </SelectItem>
                    ))}
                    {modules.length === 0 && (
                      <SelectItem value="none" disabled>No modules found. Create one first.</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date (Optional)</Label>
                <Input 
                  id="due_date" 
                  type="date"
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)} 
                />
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-sm font-medium">Select Staff</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Choose who needs to complete this training.</p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => handleSelectRole('staff')}>
                    Select All Staff
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => handleSelectRole('manager')}>
                    Select All Managers
                  </Button>
                </div>
              </div>

              <div className="border rounded-md divide-y max-h-[300px] overflow-y-auto">
                {profiles.map(profile => (
                  <div key={profile.user_id} className="flex items-center p-3 hover:bg-muted/50 transition-colors">
                    <Checkbox 
                      id={`user-${profile.user_id}`} 
                      checked={selectedUsers.includes(profile.user_id)}
                      onCheckedChange={() => toggleUser(profile.user_id)}
                      className="mr-3"
                    />
                    <div className="flex-1">
                      <Label htmlFor={`user-${profile.user_id}`} className="cursor-pointer font-medium">
                        {profile.full_name || profile.email}
                      </Label>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline" className="capitalize text-xs">{profile.role}</Badge>
                      <Badge variant="secondary" className="capitalize text-xs">{profile.branch || "No Branch"}</Badge>
                    </div>
                  </div>
                ))}
                
                {profiles.length === 0 && (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    No users found.
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-right">
                {selectedUsers.length} users selected
              </p>
            </div>

          </CardContent>
          <CardFooter className="border-t bg-muted/10 px-6 py-4 justify-end">
            <Button type="submit" disabled={loading || !selectedModule || selectedUsers.length === 0}>
              {loading ? "Assigning..." : "Assign Training"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
