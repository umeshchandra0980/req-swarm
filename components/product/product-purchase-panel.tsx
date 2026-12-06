'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Check, ShoppingBag, Tag } from 'lucide-react'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { toast } from '@/components/liquid-glass/glass-toast'
import { PinChecker } from '@/components/product/pin-checker'
import { PriceDisplay } from '@/components/shop/price-display'
import { StarRating } from '@/components/shop/star-rating'
import { getBrandName, getProductOffers, getStartingVariant } from '@/lib/catalog'
import { useCart } from '@/hooks/use-cart'
import { formatStorage } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Product } from '@/types/shop'

export function ProductPurchasePanel({ product }: { product: Product }) {
  const router = useRouter()
  const { addItem, openCart } = useCart()
  const [colorName, setColorName] = useState(product.colors[0].name)
  const [variantId, setVariantId] = useState(getStartingVariant(product).id)

  const variant = product.variants.find((item) => item.id === variantId) ?? getStartingVariant(product)
  const draft = { slug: product.slug, variantId: variant.id, colorName }
  const offers = getProductOffers(product)

  async function handleAddToCart() {
    addItem(draft)
    toast.success(`${product.name} added to cart`, {
      action: { label: 'View cart', onAction: openCart },
    })
  }

  function handleBuyNow() {
    addItem(draft)
    router.push('/cart')
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          {getBrandName(product.brandSlug)}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{product.name}</h1>
        <p className="text-lg text-muted-foreground text-pretty">{product.tagline}</p>
        <StarRating rating={product.rating} reviewCount={product.reviewCount} />
      </header>

      <div className="flex flex-col gap-2">
        <PriceDisplay price={variant.price} mrp={variant.mrp} size="lg" />
        <p className="text-xs text-muted-foreground">Inclusive of all taxes. EMI options available at checkout.</p>
        <p className={cn('text-sm font-medium', product.inStock ? 'text-primary' : 'text-muted-foreground')}>
          {product.inStock ? 'In stock, dispatched within 24 hours' : 'Currently unavailable'}
        </p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-semibold">
          Colour: <span className="font-normal text-muted-foreground">{colorName}</span>
        </legend>
        <div className="flex flex-wrap gap-3">
          {product.colors.map((color) => {
            const isSelected = color.name === colorName
            return (
              <button
                key={color.name}
                type="button"
                aria-pressed={isSelected}
                aria-label={color.name}
                title={color.name}
                onClick={() => setColorName(color.name)}
                className={cn(
                  'flex size-10 items-center justify-center rounded-full ring-1 ring-border transition-shadow',
                  isSelected && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                )}
              >
                <span className="size-7 rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-semibold">Memory and storage</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {product.variants.map((option) => {
            const isSelected = option.id === variant.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setVariantId(option.id)}
                className={cn(
                  'flex flex-col items-start gap-1 rounded-xl border px-4 py-3 text-left transition-colors',
                  isSelected ? 'border-foreground ring-1 ring-foreground' : 'border-border hover:border-foreground/40',
                )}
              >
                <span className="text-sm font-semibold">
                  {option.ram}GB + {formatStorage(option.storage)}
                </span>
                <span className="text-xs text-muted-foreground">₹{option.price.toLocaleString('en-IN')}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3">
        <GlassActionButton
          size="lg"
          material="tinted"
          disabled={!product.inStock}
          className="w-full bg-blue-600 text-white"
          icon={<ShoppingBag aria-hidden="true" />}
          pendingLabel="Adding"
          successLabel="Added"
          resetAfter={2200}
          onAction={handleAddToCart}
        >
          {product.inStock ? 'Add to cart' : 'Unavailable'}
        </GlassActionButton>
        <GlassButton
          size="lg"
          material="tinted"
          className="w-full bg-neutral-950 text-white"
          disabled={!product.inStock}
          onClick={handleBuyNow}
        >
          Buy now
        </GlassButton>
      </div>

      <ul className="flex flex-col gap-3 border-t border-border pt-6">
        {product.highlights.map((highlight) => (
          <li key={highlight} className="flex items-start gap-3 text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {highlight}
          </li>
        ))}
      </ul>

      <section aria-labelledby="offers-title" className="flex flex-col gap-3">
        <h2 id="offers-title" className="flex items-center gap-2 text-sm font-semibold">
          <Tag className="size-4" aria-hidden="true" />
          Offers
        </h2>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          {offers.map((offer) => (
            <li key={offer}>{offer}</li>
          ))}
        </ul>
      </section>

      <PinChecker />
    </div>
  )
}
