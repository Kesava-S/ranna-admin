import { NextResponse, type NextRequest } from "next/server"
import { USE_MOCK } from "@/lib/mock-data"
import { createServerClient } from "@supabase/ssr"

export async function proxy(request: NextRequest) {
  // Mock mode: allow all routes without auth
  if (USE_MOCK) {
    if (request.nextUrl.pathname === "/" || request.nextUrl.pathname === "/auth/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  if (pathname.startsWith("/auth")) {
    if (user) return NextResponse.redirect(new URL("/dashboard", request.url))
    return supabaseResponse
  }

  if (!user) return NextResponse.redirect(new URL("/auth/login", request.url))

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single()
  if (pathname.startsWith("/settings") && profile?.role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
