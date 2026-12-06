import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import { AnnouncementBar } from '@/components/layout/announcement-bar'
import { CartDrawer } from '@/components/shop/cart-drawer'
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })

export const metadata: Metadata = {
  title: 'Shivamani Mobiles | Premium Smartphones in India',
  description:
    'Shop the latest flagship and mid-range smartphones, accessories and special offers at Shivamani Mobiles.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} bg-background`}>
      <body className="font-sans antialiased">
        <AnnouncementBar />
        <SiteHeader />
        <main className="min-h-[70vh] pb-24 md:pb-0">{children}</main>
        <SiteFooter />
        <MobileBottomNav />
        <CartDrawer />
        <GlassToaster side="bottom" align="end" title="Shivamani Mobiles" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
