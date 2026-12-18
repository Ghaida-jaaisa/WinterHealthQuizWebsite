import React from "react"
import type { Metadata } from "next"
import "./styles.css"

const title = "شتاء آمن | اختبار الصحة والسلامة"
const description =
  "A friendly Arabic quiz for teenage girls that builds winter health and road safety awareness, with private scoring and tools for educators to manage questions."

export const metadata: Metadata = {
  title,
  description,
  robots: { follow: false, index: false },
  icons: { icon: "/winter-safe.svg" },
  openGraph: { title, description },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
