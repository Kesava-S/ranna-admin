import { createClient } from '@/lib/supabase/client'

export async function getUserProfile(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('role, full_name, email, branch, is_active')
    .eq('user_id', userId)
    .single()
  if (error) return null
  return data
}

export type UserRole = 'admin' | 'manager' | 'staff'
