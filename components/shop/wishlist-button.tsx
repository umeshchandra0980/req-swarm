'use client'

import { Heart } from 'lucide-react'
import { toast } from '@/components/liquid-glass/glass-toast'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/hooks/use-wishlist'
import { getProduct } from '@/lib/catalog'
import { cn } from '@/lib/utils'

export function WishlistButton({ slug, className }: { slug: string; className?: string }) {
  const { has, toggle } = useWishlist()
  const isSaved = has(slug)
  const name = getProduct(slug)?.name ?? 'Product'

  function handleClick() {
    toggle(slug)
    if (isSaved) {
      toast.info(`${name} removed from wishlist`)
    } else {
      toast.success(`${name} saved to wishlist`)
    }
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={handleClick}
      className={cn('rounded-full bg-background shadow-sm hover:bg-background', className)}
    >
      <Heart
        className={cn('size-4 transition-colors', isSaved ? 'fill-foreground text-foreground' : 'text-muted-foreground')}
      />
    </Button>
  )
}
