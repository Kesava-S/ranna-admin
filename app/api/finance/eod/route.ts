import { NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

// Initialize Supabase Admin Client
function getAdminClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.")
  }
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()

    // 1. Verify the current user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // 2. Fetch user profile role and branch
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, branch')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    // 3. Only admins and managers can review reports
    if (profile.role !== 'admin' && profile.role !== 'manager') {
      return NextResponse.json({ error: "Only admins and managers can review reports" }, { status: 403 })
    }

    // 4. Parse request body
    const body = await request.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const adminClient = getAdminClient()

    // 5. If manager, verify branch matches the report branch
    if (profile.role === 'manager') {
      const { data: report } = await adminClient
        .from('finance_eod_reports')
        .select('branch')
        .eq('id', id)
        .single()

      if (!report) {
        return NextResponse.json({ error: "Report not found" }, { status: 404 })
      }

      if (report.branch !== profile.branch) {
        return NextResponse.json({ error: "Managers can only review reports for their own branch" }, { status: 403 })
      }
    }

    // 6. Update the report status
    const { data, error } = await adminClient
      .from('finance_eod_reports')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error("EOD status update error:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, data })

  } catch (error: any) {
    console.error("EOD status PATCH error:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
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
      return NextResponse.json({ error: "Only admins can delete reports" }, { status: 403 })
    }

    // 2. Get ID to delete
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: "Missing report ID" }, { status: 400 })
    }

    const adminClient = getAdminClient()

    // 3. Delete the report
    const { error } = await adminClient
      .from('finance_eod_reports')
      .delete()
      .eq('id', id)

    if (error) {
      console.error("EOD delete error:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error("EOD status DELETE error:", error)
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 })
  }
}
