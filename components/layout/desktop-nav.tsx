'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Sparkles } from 'lucide-react'
import { brands } from '@/data/brands'
import { categoryNav } from '@/data/navigation'

type MenuKey = 'shop' | 'brands' | 'about' | null

const SHOP_VISUAL_CARDS = [
  {
    title: 'iPhone Cases',
    subtitle: 'Anti-yellow, stand & rugged armor',
    href: '/accessories',
    image: '/images/cases/monster.webp',
  },
  {
    title: 'Smartphones',
    subtitle: 'Flagships, foldables & mid-range',
    href: '/smartphones',
    image: '/images/products/iphone-17-pro.png',
  },
  {
    title: 'Accessories',
    subtitle: 'Audio, GaN chargers & MagPower',
    href: '/accessories',
    image: '/images/accessories/wireless-earbuds.png',
  },
  {
    title: 'Free Protection',
    subtitle: 'Free screen guard offer bundles',
    href: '/#free-protection-heading',
    image: '/images/cases/v3.webp',
  },
] as const

const ABOUT_LINKS = [
  {
    title: 'Our Story',
    description: 'How Shivamani Mobiles started and what we stand for.',
    href: '/about',
  },
  {
    title: 'Visit & Contact',
    description: 'Showroom hours, phone line, and after-sales support.',
    href: '/contact',
  },
  {
    title: 'Special Offers',
    description: 'Bank cashbacks, trade-in bonuses, and bundle deals.',
    href: '/offers',
  },
] as const

export function DesktopNav() {
  const pathname = usePathname()
  const [openMenu, setOpenMenu] = useState<MenuKey>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setOpenMenu(null)
  }, [pathname])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), 140)
  }

  const openWithCancel = (menu: MenuKey) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    setOpenMenu(menu)
  }

  return (
    <div
      ref={navRef}
      onMouseLeave={scheduleClose}
      className="hidden items-center md:flex"
    >
      <nav aria-label="Main navigation" className="flex items-center gap-1 lg:gap-2">
        {/* SHOP Dropdown Trigger */}
        <button
          type="button"
          aria-expanded={openMenu === 'shop'}
          onMouseEnter={() => openWithCancel('shop')}
          onClick={() => setOpenMenu(openMenu === 'shop' ? null : 'shop')}
          className={`inline-flex h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            openMenu === 'shop'
              ? 'bg-neutral-100 text-neutral-950'
              : 'text-neutral-700 hover:bg-neutral-100/70 hover:text-neutral-950'
          }`}
        >
          <span>Shop</span>
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              openMenu === 'shop' ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {/* BEST SELLERS */}
        <Link
          href="/smartphones?sort=featured"
          onMouseEnter={() => openWithCancel(null)}
          className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-[12px] font-medium tracking-[0.06em] text-neutral-800 uppercase transition-colors hover:bg-neutral-100/70 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Sparkles className="size-3 text-neutral-700" aria-hidden="true" />
          <span>Best Sellers</span>
        </Link>

        {/* OFFER ZONE */}
        <Link
          href="/offers"
          onMouseEnter={() => openWithCancel(null)}
          className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-[12px] font-medium tracking-[0.06em] text-neutral-800 uppercase transition-colors hover:bg-blue-50/70 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Sparkles className="size-3 text-blue-600" aria-hidden="true" />
          <span>Offer Zone</span>
        </Link>

        {/* NEW DROPS */}
        <Link
          href="/smartphones?sort=newest"
          onMouseEnter={() => openWithCancel(null)}
          className="inline-flex h-9 items-center rounded-full px-3 text-[12px] font-medium tracking-[0.06em] text-neutral-700 uppercase transition-colors hover:bg-neutral-100/70 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          New Drops
        </Link>

        {/* BRANDS Dropdown Trigger */}
        <button
          type="button"
          aria-expanded={openMenu === 'brands'}
          onMouseEnter={() => openWithCancel('brands')}
          onClick={() => setOpenMenu(openMenu === 'brands' ? null : 'brands')}
          className={`hidden h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:inline-flex ${
            openMenu === 'brands'
              ? 'bg-neutral-100 text-neutral-950'
              : 'text-neutral-700 hover:bg-neutral-100/70 hover:text-neutral-950'
          }`}
        >
          <span>Brands</span>
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              openMenu === 'brands' ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {/* ABOUT Dropdown Trigger */}
        <button
          type="button"
          aria-expanded={openMenu === 'about'}
          onMouseEnter={() => openWithCancel('about')}
          onClick={() => setOpenMenu(openMenu === 'about' ? null : 'about')}
          className={`inline-flex h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            openMenu === 'about'
              ? 'bg-neutral-100 text-neutral-950'
              : 'text-neutral-700 hover:bg-neutral-100/70 hover:text-neutral-950'
          }`}
        >
          <span>About</span>
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              openMenu === 'about' ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </nav>

      {/* Full-Width Visual Mega Menu Panel */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            key={openMenu}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => openWithCancel(openMenu)}
            className="absolute inset-x-0 top-full z-50 border-b border-neutral-200/80 bg-white/98 shadow-[0_24px_48px_-16px_rgba(15,23,42,0.14)] backdrop-blur-xl"
          >
            <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
              {openMenu === 'shop' && (
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-4 gap-5">
                    {SHOP_VISUAL_CARDS.map((card) => (
                      <Link
                        key={card.title}
                        href={card.href}
                        onClick={() => setOpenMenu(null)}
                        className="group flex flex-col gap-2.5"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f4f5f7]">
                          <Image
                            src={card.image}
                            alt={card.title}
                            fill
                            sizes="260px"
                            className="object-contain p-3 transition-transform duration-400 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-semibold tracking-[0.04em] text-neutral-950 uppercase group-hover:text-blue-600">
                              {card.title}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-500">
                              {card.subtitle}
                            </p>
                          </div>
                          <ArrowUpRight
                            className="size-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Quick Category Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
                        Browse:
                      </span>
                      {categoryNav.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-950 hover:text-white"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {openMenu === 'brands' && (
                <div className="grid grid-cols-3 gap-3">
                  {brands.map((brand) => (
                    <Link
                      key={brand.slug}
                      href={`/brands/${brand.slug}`}
                      onClick={() => setOpenMenu(null)}
                      className="group flex items-center justify-between rounded-xl border border-neutral-100 bg-[#fafafa] px-4 py-3 transition-colors hover:border-neutral-300 hover:bg-white"
                    >
                      <div>
                        <p className="text-sm font-semibold text-neutral-950 group-hover:text-blue-600">
                          {brand.name}
                        </p>
                        <p className="text-xs text-neutral-500">{brand.tagline}</p>
                      </div>
                      <ArrowUpRight
                        className="size-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              )}

              {openMenu === 'about' && (
                <div className="grid grid-cols-3 gap-4">
                  {ABOUT_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="group flex flex-col justify-between rounded-xl border border-neutral-100 bg-[#fafafa] p-4 transition-colors hover:border-neutral-300 hover:bg-white"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-neutral-950 group-hover:text-blue-600">
                          {item.title}
                        </p>
                        <ArrowUpRight
                          className="size-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                        {item.description}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
