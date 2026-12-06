import Image from 'next/image'
import Link from 'next/link'
import { AddToCartButton } from '@/components/shop/add-to-cart-button'
import { PriceDisplay } from '@/components/shop/price-display'
import { StarRating } from '@/components/shop/star-rating'
import { WishlistButton } from '@/components/shop/wishlist-button'
import { GlassBadge } from '@/components/liquid-glass/glass-badge'
import { Badge } from '@/components/ui/badge'
import { getBrandName, getStartingVariant } from '@/lib/catalog'
import { formatStorage } from '@/lib/format'
import type { Product } from '@/types/shop'

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const variant = getStartingVariant(product)
  const href = `/product/${product.slug}`
  const brandName = getBrandName(product.brandSlug)

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
        <Link href={href} className="absolute inset-0" tabIndex={-1} aria-hidden="true">
          <Image
            src={product.image}
            alt={`${product.name} in ${product.colors[0].name}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>
        {product.badge &&
          (product.badge.length <= 6 ? (
            <GlassBadge className="absolute top-3 left-3 bg-blue-600 text-white">
              {product.badge}
            </GlassBadge>
          ) : (
            <Badge variant="secondary" className="absolute top-3 left-3 border border-border bg-background text-foreground">
              {product.badge}
            </Badge>
          ))}
        {!product.inStock && (
          <Badge variant="secondary" className="absolute bottom-3 left-3 bg-foreground text-background">
            Out of stock
          </Badge>
        )}
        <WishlistButton slug={product.slug} className="absolute top-3 right-3" />
      </div>

      <div className="flex flex-1 flex-col gap-2 pt-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{brandName}</p>
        <h3>
          <Link href={href} className="text-sm leading-snug font-semibold hover:text-primary sm:text-base">
            {product.name}
          </Link>
        </h3>
        <p className="text-xs text-muted-foreground">
          {variant.ram}GB RAM · {formatStorage(variant.storage)}
        </p>
        <StarRating rating={product.rating} className="hidden sm:flex" />
        <PriceDisplay price={variant.price} mrp={variant.mrp} className="mt-auto pt-1" />
        <AddToCartButton
          draft={{ slug: product.slug, variantId: variant.id, colorName: product.colors[0].name }}
          itemName={product.name}
          className="mt-2"
          label={product.inStock ? 'Add to cart' : 'Notify me'}
        />
      </div>
    </article>
  )
}
