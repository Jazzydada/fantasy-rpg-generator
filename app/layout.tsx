import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Chronicles of Heroes — Fantasy Character Generator',
  description: 'Generate cinematic D&D-style fantasy character cards with AI portraits',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  )
}
