'use client'

import Link from 'next/link'
import { Heart, Search, ShoppingBag, X } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass/glass-button-group'
import { useCart } from '@/hooks/use-cart'
import { useWishlist } from '@/hooks/use-wishlist'

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span
      aria-hidden="true"
      className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] leading-none font-semibold text-white"
    >
      {count}
    </span>
  )
}

interface HeaderActionsProps {
  isSearchOpen?: boolean
  onToggleSearch?: () => void
}

export function HeaderActions({
  isSearchOpen = false,
  onToggleSearch,
}: HeaderActionsProps) {
  const { itemCount, openCart } = useCart()
  const { count: wishlistCount } = useWishlist()

  return (
    <div className="flex items-center gap-2">
      {onToggleSearch && (
        <GlassButton
          type="button"
          size="md"
          material="tinted"
          aria-expanded={isSearchOpen}
          aria-label={isSearchOpen ? 'Close search' : 'Search smartphones and cases'}
          onClick={onToggleSearch}
          className="w-10 !px-0 bg-neutral-100/90 text-neutral-900"
          icon={isSearchOpen ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
        />
      )}

      <GlassButtonGroup
        size="md"
        aria-label="Wishlist and cart"
        className="bg-neutral-100/90 text-neutral-900"
      >
        <GlassButtonGroupItem asChild>
          <Link href="/wishlist" aria-label={`Wishlist, ${wishlistCount} saved`}>
            <Heart aria-hidden="true" />
            <CountBadge count={wishlistCount} />
          </Link>
        </GlassButtonGroupItem>

        <GlassButtonGroupSeparator />

        <GlassButtonGroupItem
          aria-label={`Open cart, ${itemCount} items`}
          onClick={openCart}
        >
          <ShoppingBag aria-hidden="true" />
          <CountBadge count={itemCount} />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
  )
}
