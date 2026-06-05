'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, UtensilsCrossed, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()

    // Step 1: Sign in with Supabase Auth
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (authError) {
      setError('Invalid email or password.')
      setLoading(false)
      return
    }

    if (data?.user) {
      // Step 2: Fetch role from profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, full_name, branch')
        .eq('user_id', data.user.id)
        .single()

      if (profileError || !profile) {
        console.error('Profile fetch error:', profileError)
        setError(`Account setup incomplete: ${profileError?.message || 'Profile row not found in database.'}`)
        await supabase.auth.signOut()
        setLoading(false)
        return
      }

      // Step 3: Store in localStorage for sidebar role logic
      localStorage.setItem('ranna_role', profile.role)
      localStorage.setItem('ranna_user', JSON.stringify({
        email: data.user.email,
        full_name: profile.full_name,
        role: profile.role,
        branch: profile.branch
      }))
      // Sync names/meta expected by other pages
      localStorage.setItem('ranna_auth', JSON.stringify({
        email: data.user.email,
        role: profile.role,
        name: profile.full_name || data.user.email?.split('@')[0] || 'User'
      }))
      localStorage.setItem('role', profile.role)
      
      router.push('/dashboard')
    } else {
      setError('Failed to retrieve user session.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="bg-primary rounded-xl p-2">
            <UtensilsCrossed className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Ranna Admin</h1>
            <p className="text-sm text-muted-foreground">Restaurant Management Portal</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>Enter your credentials to access the admin panel</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="you@ranna.co.uk" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-sm text-destructive font-medium bg-destructive/10 p-2.5 rounded-md">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Sign In
              </Button>
            </form>

            <div className="mt-6 p-3 rounded-lg bg-muted text-xs text-muted-foreground space-y-1">
              <p className="font-semibold">Demo credentials:</p>
              <p>admin@ranna.co.uk / admin123</p>
              <p>manager@ranna.co.uk / manager123</p>
              <p>staff@ranna.co.uk / staff123</p>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()} Ranna Restaurant Group — London
        </p>
      </div>
    </div>
  )
}
