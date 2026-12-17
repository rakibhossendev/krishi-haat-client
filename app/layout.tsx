import type { Metadata } from "next"
import { Fraunces, Inter } from "next/font/google"
import { Toaster } from "sonner"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "KrishiHaat — Farm-to-Home Harvest Pre-Orders",
    template: "%s | KrishiHaat",
  },
  description:
    "Pre-order the upcoming harvest straight from verified farmer groups in Bangladesh. Fresh mango, lychee, rice, honey and river fish at a fair price, paid securely with SSLCommerz.",
  keywords: [
    "harvest pre-order",
    "farm to home",
    "fresh produce Bangladesh",
    "KrishiHaat",
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        "font-sans",
        inter.variable,
        fraunces.variable
      )}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
