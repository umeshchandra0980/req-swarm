'use client'

import Link from 'next/link'
import { Heart, ShoppingBag } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useCart } from '@/hooks/use-cart'
import { useWishlist } from '@/hooks/use-wishlist'

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span
      aria-hidden="true"
      className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground"
    >
      {count}
    </span>
  )
}

export function HeaderActions() {
  const { itemCount, openCart } = useCart()
  const { count: wishlistCount } = useWishlist()

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/wishlist"
        aria-label={`Wishlist, ${wishlistCount} saved`}
        className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'relative' })}
      >
        <Heart className="size-5" />
        <CountBadge count={wishlistCount} />
      </Link>
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        aria-label={`Open cart, ${itemCount} items`}
        onClick={openCart}
      >
        <ShoppingBag className="size-5" />
        <CountBadge count={itemCount} />
      </Button>
    </div>
  )
}
