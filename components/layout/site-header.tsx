'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BrandLogo } from '@/components/layout/brand-logo'
import { DesktopNav } from '@/components/layout/desktop-nav'
import { HeaderActions } from '@/components/layout/header-actions'
import { MobileMenu } from '@/components/layout/mobile-menu'
import { SiteSearch } from '@/components/layout/site-search'

export function SiteHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/95 backdrop-blur-md supports-backdrop-filter:bg-white/85">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Geometric Brand Logo */}
        <div className="flex items-center gap-2">
          <MobileMenu />
          <BrandLogo />
        </div>

        {/* Center: Clean Single-Row Mega Menu Navigation */}
        <DesktopNav />

        {/* Right: Minimalist Search, Wishlist & Bag */}
        <HeaderActions
          isSearchOpen={isSearchOpen}
          onToggleSearch={() => setIsSearchOpen((prev) => !prev)}
        />
      </div>

      {/* Expandable Instant Search Panel */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="border-t border-neutral-100 bg-white"
          >
            <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3 sm:px-6">
              <SiteSearch autoFocus className="flex-1" />
              <span className="hidden rounded-md border border-neutral-200 px-2 py-1 text-[11px] font-medium text-neutral-400 sm:inline-block">
                ESC
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
