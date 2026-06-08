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
      return NextResponse.json({ error: "Only admins can modify permissions" }, { status: 403 })
    }

    // 2. Parse request body
    const body = await request.json()
    const { role_name, section, can_view, can_edit } = body

    if (!role_name || !section) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // 3. Initialize Supabase Admin Client
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ 
        error: "Server Configuration Error", 
        details: "SUPABASE_SERVICE_ROLE_KEY is missing." 
      }, { status: 500 })
    }

    const adminAuthClient = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // 4. Update the permission via Admin client
    const { data, error } = await adminAuthClient
      .from('role_permissions')
      .upsert({ 
        role_name, 
        section, 
        can_view, 
        can_edit,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'role_name,section'
      })
      .select()
      .single()

    if (error) {
      console.error("Permission upsert error:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, data })

  } catch (error: any) {
    console.error("Permission modification error:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}
