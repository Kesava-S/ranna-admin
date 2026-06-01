"use client"

import { MockDataProvider } from "@/hooks/useMockData"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MockDataProvider>
      {children}
    </MockDataProvider>
  )
}
