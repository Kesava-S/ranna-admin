"use client"

import { useEffect, useState, Suspense } from "react"
import { usePathname } from "next/navigation"
import { Loader2, UtensilsCrossed } from "lucide-react"

function PageLoaderComponent() {
  const pathname = usePathname()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Show loader on route change, then hide after a brief delay
    setLoading(true)
    const timer = setTimeout(() => {
      setLoading(false)
    }, 450)
    return () => clearTimeout(timer)
  }, [pathname])

  if (!loading) return null

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#1C3A2F]/95 text-white backdrop-blur-sm transition-opacity duration-300">
      <div className="flex flex-col items-center gap-4">
        <div className="bg-primary rounded-xl p-3 animate-bounce">
          <UtensilsCrossed className="h-10 w-10 text-primary-foreground" />
        </div>
        <div className="flex items-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-primary-foreground" />
          <span className="text-sm font-medium tracking-wider">Loading...</span>
        </div>
      </div>
    </div>
  )
}

export function PageLoader() {
  return (
    <Suspense fallback={null}>
      <PageLoaderComponent />
    </Suspense>
  )
}
