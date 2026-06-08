import { NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // 1. Verify the current user is an admin
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: "Only admins can create new users" }, { status: 403 })
    }

    // 2. Parse request body
    const body = await request.json()
    const { email, password, full_name, role, branch } = body

    if (!email || !password || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // 3. Initialize Supabase Admin Client
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ 
        error: "Server Configuration Error", 
        details: "SUPABASE_SERVICE_ROLE_KEY is missing. Please add it to your .env.local and restart the server." 
      }, { status: 500 })
    }

    const adminAuthClient = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // 4. Create User in Supabase Auth
    const { data: newUser, error: createError } = await adminAuthClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm for internal accounts
    })

    if (createError) {
      return NextResponse.json({ error: createError.message }, { status: 400 })
    }

    // 5. The schema trigger `on_auth_user_created` will automatically create the public.profiles record
    // We just need to update it with the specific name, role, and branch provided.
    // Wait for a tiny bit to ensure the trigger has fired
    await new Promise(resolve => setTimeout(resolve, 500))

    const { error: updateError } = await adminAuthClient
      .from('profiles')
      .update({
        full_name: full_name || null,
        role: role,
        branch: branch || null,
        is_active: true
      })
      .eq('user_id', newUser.user.id)

    if (updateError) {
      // If we failed to update the profile, we should probably delete the user or return a warning
      console.error("Failed to update new user profile:", updateError)
      return NextResponse.json({ 
        error: "User created in auth, but failed to update profile details.", 
        details: updateError.message 
      }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      user: { id: newUser.user.id, email: newUser.user.email, role, branch } 
    })

  } catch (error: any) {
    console.error("User creation error:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}
