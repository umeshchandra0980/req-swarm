'use client'

import Link from 'next/link'
import { Heart, Search, ShoppingBag, X } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useCart } from '@/hooks/use-cart'
import { useWishlist } from '@/hooks/use-wishlist'

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span
      aria-hidden="true"
      className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] leading-none font-semibold text-white"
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
    <div className="flex items-center gap-0.5 sm:gap-1">
      {onToggleSearch && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-expanded={isSearchOpen}
          aria-label={isSearchOpen ? 'Close search' : 'Search smartphones and cases'}
          onClick={onToggleSearch}
          className="cursor-pointer rounded-full text-neutral-800 hover:bg-neutral-100 hover:text-neutral-950"
        >
          {isSearchOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Search className="size-5" aria-hidden="true" />
          )}
        </Button>
      )}

      <Link
        href="/wishlist"
        aria-label={`Wishlist, ${wishlistCount} saved`}
        className={buttonVariants({
          variant: 'ghost',
          size: 'icon',
          className:
            'relative rounded-full text-neutral-800 hover:bg-neutral-100 hover:text-neutral-950',
        })}
      >
        <Heart className="size-5" />
        <CountBadge count={wishlistCount} />
      </Link>

      <Button
        variant="ghost"
        size="icon"
        className="relative cursor-pointer rounded-full text-neutral-800 hover:bg-neutral-100 hover:text-neutral-950"
        aria-label={`Open cart, ${itemCount} items`}
        onClick={openCart}
      >
        <ShoppingBag className="size-5" />
        <CountBadge count={itemCount} />
      </Button>
    </div>
  )
}
