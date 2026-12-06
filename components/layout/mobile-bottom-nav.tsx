'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { Heart, Home, LayoutGrid, ShoppingBag, Tag, type LucideIcon } from 'lucide-react'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { mobileBottomNav } from '@/data/navigation'
import { useCart } from '@/hooks/use-cart'
import { useWishlist } from '@/hooks/use-wishlist'
import { cn } from '@/lib/utils'

const icons: Record<(typeof mobileBottomNav)[number]['icon'], LucideIcon> = {
  home: Home,
  grid: LayoutGrid,
  tag: Tag,
  heart: Heart,
  bag: ShoppingBag,
}

function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function MobileBottomNav() {
  const pathname = usePathname()
  const { itemCount } = useCart()
  const { count: wishlistCount } = useWishlist()

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <GlassCard
        live
        blur={8}
        tint={0.8}
        className="pointer-events-auto mx-auto max-w-md rounded-full border border-black/[0.08] p-1.5"
      >
        <ul className="grid grid-cols-5 items-center gap-0.5">
          {mobileBottomNav.map((item) => {
            const Icon = icons[item.icon]
            const isActive = isActivePath(pathname, item.href)
            const badge = item.icon === 'bag' ? itemCount : item.icon === 'heart' ? wishlistCount : 0

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[11px] font-medium transition-colors',
                    isActive ? 'text-blue-600' : 'text-neutral-600 hover:text-neutral-950',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-bottom-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-blue-600/[0.09]"
                    />
                  )}
                  <span className="relative z-10">
                    <Icon className="size-5" aria-hidden="true" />
                    {badge > 0 && (
                      <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] leading-none font-semibold text-white">
                        {badge}
                      </span>
                    )}
                  </span>
                  <span className="relative z-10 leading-none">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </GlassCard>
    </nav>
  )
}
