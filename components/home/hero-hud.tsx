'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Heart, ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '@/hooks/use-cart'
import { useWishlist } from '@/hooks/use-wishlist'
import { discountPercent, formatPrice, formatStorage } from '@/lib/format'
import type { Product, ProductColor, ProductVariant } from '@/types/shop'

interface HeroConfiguratorProps {
  product: Product
  selectedVariant: ProductVariant
  selectedVariantIndex: number
  onSelectVariant: (index: number) => void
  selectedColor: ProductColor
  selectedColorIndex: number
  onSelectColor: (index: number) => void
  onInteract?: () => void
}

export function HeroConfigurator({
  product,
  selectedVariant,
  selectedVariantIndex,
  onSelectVariant,
  selectedColor,
  selectedColorIndex,
  onSelectColor,
  onInteract,
}: HeroConfiguratorProps) {
  const { addItem, openCart } = useCart()
  const { has, toggle } = useWishlist()
  const [justAdded, setJustAdded] = useState(false)

  const isSaved = has(product.slug)
  const savings = discountPercent(selectedVariant.price, selectedVariant.mrp)

  function handleAddToBag() {
    onInteract?.()
    addItem({
      slug: product.slug,
      variantId: selectedVariant.id,
      colorName: selectedColor.name,
      quantity: 1,
    })
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1600)
    toast.success(`${product.name} (${formatStorage(selectedVariant.storage)}) added to cart`, {
      action: { label: 'View cart', onClick: openCart },
    })
  }

  function handleToggleWishlist() {
    onInteract?.()
    toggle(product.slug)
    if (isSaved) {
      toast(`${product.name} removed from wishlist`)
    } else {
      toast.success(`${product.name} saved to wishlist`)
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)] sm:p-4">
      {/* Top Row: Storage & Finish Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Storage Capacity */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-neutral-500">Storage</span>
          <div
            role="radiogroup"
            aria-label={`Select ${product.name} storage capacity`}
            className="flex items-center gap-1"
          >
            {product.variants.map((variant, idx) => {
              const isSelected = idx === selectedVariantIndex
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    onInteract?.()
                    onSelectVariant(idx)
                  }}
                  className={`min-h-8 cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-neutral-950 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {formatStorage(variant.storage)}
                </button>
              )
            })}
          </div>
        </div>

        {/* Finish Swatches */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-neutral-500">{selectedColor.name}</span>
          <div
            role="radiogroup"
            aria-label={`Select ${product.name} colour finish`}
            className="flex items-center gap-1.5"
          >
            {product.colors.map((color, idx) => {
              const isSelected = idx === selectedColorIndex
              return (
                <button
                  key={color.name}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={color.name}
                  title={color.name}
                  onClick={() => {
                    onInteract?.()
                    onSelectColor(idx)
                  }}
                  className="relative flex size-7 cursor-pointer items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span
                    className="size-4 rounded-full border border-black/15"
                    style={{ backgroundColor: color.hex }}
                  />
                  {isSelected && (
                    <motion.span
                      layoutId="hero-finish-ring"
                      className="absolute inset-0.5 rounded-full border-[1.5px] border-neutral-950"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Live Price + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
        <div className="flex items-baseline gap-2">
          <motion.span
            key={`${product.slug}-${selectedVariant.id}`}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="text-lg font-semibold tracking-tight tabular-nums text-neutral-950 sm:text-xl"
          >
            {formatPrice(selectedVariant.price)}
          </motion.span>
          {selectedVariant.mrp > selectedVariant.price && (
            <span className="text-xs text-neutral-400 line-through tabular-nums">
              {formatPrice(selectedVariant.mrp)}
            </span>
          )}
          {savings > 0 && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
              {savings}% off
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Heart
              className={`size-4 transition-colors ${
                isSaved ? 'fill-rose-500 text-rose-500' : 'text-neutral-600'
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={handleAddToBag}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 text-xs font-semibold text-white transition-colors hover:bg-blue-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            {justAdded ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                <span>Added to bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="size-4" aria-hidden="true" />
                <span>Add to bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
