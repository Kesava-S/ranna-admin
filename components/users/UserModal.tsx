"use client"

import { useState, useEffect } from "react"
import { Profile } from "@/hooks/useStores"
import { useUsers } from "@/hooks/useUsers"
import { useStores } from "@/hooks/useStores"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

interface UserModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: Profile | null
  onSuccess: () => void
}

export function UserModal({ open, onOpenChange, user, onSuccess }: UserModalProps) {
  const { updateUserProfile, roles } = useUsers()
  const { stores } = useStores()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form State
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [role, setRole] = useState("staff")
  const [branch, setBranch] = useState("none")
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    if (open) {
      if (user) {
        setEmail(user.email)
        setFullName(user.full_name || "")
        setRole(user.role || "staff")
        setBranch(user.branch || "none")
        setIsActive(user.is_active ?? true)
      } else {
        setEmail("")
        setPassword("")
        setFullName("")
        setRole("staff")
        setBranch("none")
        setIsActive(true)
      }
      setError(null)
    }
  }, [open, user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const branchVal = branch === "none" ? null : branch

      if (user) {
        // Update existing profile
        await updateUserProfile(user.user_id, {
          full_name: fullName,
          role: role as "admin" | "manager" | "staff",
          branch: branchVal,
          is_active: isActive
        })
      } else {
        // Create new user via API
        if (!password) {
          throw new Error("Password is required for new users")
        }

        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            full_name: fullName,
            role,
            branch: branchVal
          })
        })

        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Failed to create user")
      }

      onSuccess()
      onOpenChange(false)
    } catch (err: any) {
      setError(err.message || "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User Profile" : "Create New User"}</DialogTitle>
          <DialogDescription>
            {user ? "Update staff member details and access roles." : "Create a new login account for a staff member."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {error && (
            <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input 
              id="email" 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="e.g. employee@ranna.co.uk"
              required 
              disabled={!!user} // Cannot change email for existing users here
            />
          </div>

          {!user && (
            <div className="space-y-2">
              <Label htmlFor="password">Temporary Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="Required"
                required 
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input 
              id="fullName" 
              value={fullName} 
              onChange={e => setFullName(e.target.value)} 
              placeholder="e.g. John Doe" 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">System Role</Label>
            <Select value={role} onValueChange={setRole} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map(r => (
                  <SelectItem key={r.name} value={r.name}>
                    <div className="flex flex-col">
                      <span>{r.name.charAt(0).toUpperCase() + r.name.slice(1)}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="branch">Store Assignment</Label>
            <Select value={branch} onValueChange={setBranch}>
              <SelectTrigger>
                <SelectValue placeholder="Select a store" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No specific store</SelectItem>
                {stores.map(s => (
                  <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {user && (
            <div className="flex items-center justify-between border rounded-lg p-3 mt-4 bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">Account Status</Label>
                <p className="text-xs text-muted-foreground">
                  {isActive ? "User can sign in." : "User is blocked from signing in."}
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          )}

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : user ? "Save Changes" : "Create User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
