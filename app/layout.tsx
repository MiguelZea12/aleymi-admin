import type { Metadata, Viewport } from "next"
import { DM_Sans, Playfair_Display } from "next/font/google"
import "./globals.css"

const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display" })
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" })

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FDF8F5",
}

export const metadata: Metadata = {
  title: "Aleymi Admin",
  description: "Panel administrativo del catálogo Aleymi",
  robots: { index: false, follow: false },
  icons: {
    icon: [{ url: "/logo-light.png", type: "image/png" }],
    apple: [{ url: "/logo-light.png", type: "image/png" }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#FDF8F5]">{children}</body>
    </html>
  )
}