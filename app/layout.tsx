import type { Metadata } from "next"
import { Playfair_Display, DM_Sans, DM_Mono } from "next/font/google"
import "./globals.css"
import { Toaster } from "sonner"

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
})

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Ranna Admin — Restaurant Management Portal",
  description: "Multi-branch restaurant management for Ranna Restaurant Group, London",
}

import { PageLoader } from "@/components/shared/PageLoader"
import { Suspense } from "react"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable} h-full antialiased`}>
      <body className="h-full bg-background">
        <Suspense fallback={null}>
          <PageLoader />
          {children}
        </Suspense>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
