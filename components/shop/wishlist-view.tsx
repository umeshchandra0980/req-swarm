'use client'

import Link from 'next/link'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { ProductCard } from '@/components/shop/product-card'
import { useWishlist } from '@/hooks/use-wishlist'
import { getProduct } from '@/lib/catalog'

export function WishlistView() {
  const { slugs } = useWishlist()
  const savedProducts = slugs.flatMap((slug) => {
    const product = getProduct(slug)
    return product ? [product] : []
  })

  if (savedProducts.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border border-dashed border-border p-10">
        <p className="text-lg font-semibold">Your wishlist is empty</p>
        <p className="text-sm text-muted-foreground">Tap the heart on any smartphone to save it here.</p>
        <GlassButton asChild size="md" material="tinted" className="bg-neutral-950 text-white">
          <Link href="/smartphones">Browse smartphones</Link>
        </GlassButton>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
      {savedProducts.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  )
}
