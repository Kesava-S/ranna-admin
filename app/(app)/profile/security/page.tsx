"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { PageHeader } from "@/components/shared/PageHeader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lock, ShieldCheck, Key } from "lucide-react"

export default function SecurityPage() {
  const supabase = createClient()
  
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [lastSignIn, setLastSignIn] = useState<string | null>(null)

  useEffect(() => {
    const fetchAuthUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (data?.user?.last_sign_in_at) {
        setLastSignIn(new Date(data.user.last_sign_in_at).toLocaleString())
      }
    }
    fetchAuthUser()
  }, [supabase])

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.")
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password
      })

      if (updateError) throw updateError
      
      setSuccess(true)
      setPassword("")
      setConfirmPassword("")
      
      setTimeout(() => setSuccess(false), 5000)
    } catch (err: any) {
      setError(err.message || "Failed to update password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader 
        title="Login & Security" 
        description="Manage your password and review your account security settings." 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card className="bg-emerald-500/5 border-emerald-500/20">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 text-emerald-600 mb-1">
                <ShieldCheck className="h-5 w-5" />
                <CardTitle className="text-base">Account Secure</CardTitle>
              </div>
              <CardDescription className="text-xs">Your account is protected by Supabase Auth.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Last Sign-In</p>
                <p className="text-sm font-medium">{lastSignIn || "Unknown"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <form onSubmit={handlePasswordChange}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-muted-foreground" />
                  Change Password
                </CardTitle>
                <CardDescription>Enter a new password to update your login credentials.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {error && (
                  <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                    {error}
                  </div>
                )}
                
                {success && (
                  <div className="p-3 text-sm text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                    Password updated successfully. Next time you log in, please use your new password.
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <Input 
                    id="password" 
                    type="password"
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    placeholder="••••••••"
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input 
                    id="confirmPassword" 
                    type="password"
                    value={confirmPassword} 
                    onChange={e => setConfirmPassword(e.target.value)} 
                    placeholder="••••••••"
                    required 
                  />
                </div>

              </CardContent>
              <CardFooter className="border-t bg-muted/10 px-6 py-4">
                <Button type="submit" disabled={loading || !password || !confirmPassword}>
                  {loading ? (
                    "Updating..."
                  ) : (
                    <>
                      <Lock className="h-4 w-4 mr-2" /> Update Password
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
  )
}
