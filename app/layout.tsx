import type { Metadata, Viewport } from 'next'
import { Fira_Code, Fira_Sans } from 'next/font/google'
import { Toaster } from 'sonner'
import { CommandPalette } from '@/components/resqswarm/command-palette'
import './globals.css'

const firaSans = Fira_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fira-sans',
})

const firaCode = Fira_Code({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-fira-code',
})

export const metadata: Metadata = {
  title: 'ResQSwarm | Real-Time Disaster Intelligence & Emergency Logistics',
  description:
    'Public city disaster intelligence and multi-agent emergency response platform powered by Groq, LangGraph, and OR-Tools.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f8fafc',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${firaSans.variable} ${firaCode.variable} bg-[#F8FAFC]`}>
      <body className="font-sans antialiased bg-[#F8FAFC] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        {children}
        <CommandPalette />
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  )
}
