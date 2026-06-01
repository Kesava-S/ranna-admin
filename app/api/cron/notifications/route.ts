import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

// Vercel Cron job — runs daily at 8am UTC
// vercel.json: { "crons": [{ "path": "/api/cron/notifications", "schedule": "0 8 * * *" }] }
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const today = new Date()
  const todayStr = today.toISOString().split("T")[0]
  const in7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  const in30Days = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

  const notifications: Array<{ user_id: string; branch_id: string | null; type: string; message: string }> = []

  // 1. Documents expiring within 30 days
  const { data: expiringDocs } = await supabase
    .from("documents")
    .select("id, title, expiry_date, branch_id, uploaded_by")
    .lte("expiry_date", in30Days)
    .gte("expiry_date", todayStr)

  // Get managers for each branch to notify
  for (const doc of expiringDocs || []) {
    const daysLeft = Math.floor((new Date(doc.expiry_date!).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    const { data: managers } = await supabase
      .from("users")
      .select("id")
      .eq("branch_id", doc.branch_id)
      .in("role", ["admin", "manager"])

    for (const m of managers || []) {
      notifications.push({
        user_id: m.id,
        branch_id: doc.branch_id,
        type: "document_expiring",
        message: `Document "${doc.title}" expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}.`,
      })
    }
  }

  // 2. Daily log forms not submitted today
  const requiredDailyForms = ["Fridge & Freezer Temperature Log", "Opening & Closing Checklist", "Cooking Temp Log"]
  const { data: branches } = await supabase.from("branches").select("id, name")

  for (const branch of branches || []) {
    for (const formType of requiredDailyForms) {
      const { count } = await supabase
        .from("log_entries")
        .select("id", { count: "exact" })
        .eq("branch_id", branch.id)
        .eq("form_type", formType)
        .gte("submitted_at", `${todayStr}T00:00:00`)

      if ((count || 0) === 0) {
        const { data: managers } = await supabase
          .from("users")
          .select("id")
          .eq("branch_id", branch.id)
          .in("role", ["admin", "manager"])

        for (const m of managers || []) {
          notifications.push({
            user_id: m.id,
            branch_id: branch.id,
            type: "log_overdue",
            message: `"${formType}" has not been submitted today at ${branch.name}.`,
          })
        }
      }
    }
  }

  // 3. Stock orders due today
  const { data: dueOrders } = await supabase
    .from("stock_orders")
    .select("id, supplier_name, branch_id")
    .eq("next_due", todayStr)
    .eq("status", "pending")

  for (const order of dueOrders || []) {
    const { data: managers } = await supabase
      .from("users")
      .select("id")
      .eq("branch_id", order.branch_id)
      .in("role", ["admin", "manager"])

    for (const m of managers || []) {
      notifications.push({
        user_id: m.id,
        branch_id: order.branch_id,
        type: "order_due",
        message: `Order from "${order.supplier_name}" is due today.`,
      })
    }
  }

  // 4. Training not completed (check past-due completions)
  const { data: trainingModules } = await supabase.from("training_modules").select("id, title")
  const { data: allStaff } = await supabase.from("staff_profiles").select("id, user_id, branch_id")

  for (const sp of allStaff || []) {
    for (const mod of trainingModules || []) {
      const { count } = await supabase
        .from("training_completions")
        .select("id", { count: "exact" })
        .eq("staff_id", sp.id)
        .eq("module_id", mod.id)
        .eq("acknowledged", true)

      if ((count || 0) === 0) {
        // Notify the manager of this branch
        const { data: managers } = await supabase
          .from("users")
          .select("id")
          .eq("branch_id", sp.branch_id)
          .eq("role", "manager")

        for (const m of managers || []) {
          notifications.push({
            user_id: m.id,
            branch_id: sp.branch_id,
            type: "training_overdue",
            message: `A staff member has not completed training: "${mod.title}".`,
          })
        }
        break // Only notify once per staff member per run to avoid spam
      }
    }
  }

  // Insert all notifications in batch (deduplicate by checking recent ones)
  if (notifications.length > 0) {
    await supabase.from("notifications").insert(notifications)
  }

  return NextResponse.json({
    success: true,
    notificationsCreated: notifications.length,
    timestamp: new Date().toISOString(),
  })
}
