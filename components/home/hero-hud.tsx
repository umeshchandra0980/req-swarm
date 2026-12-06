'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Heart, ShoppingBag } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { toast } from '@/components/liquid-glass/glass-toast'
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
      action: { label: 'View cart', onAction: openCart },
    })
  }

  function handleToggleWishlist() {
    onInteract?.()
    toggle(product.slug)
    if (isSaved) {
      toast.info(`${product.name} removed from wishlist`)
    } else {
      toast.success(`${product.name} saved to wishlist`)
    }
  }

  return (
    <GlassCard live blur={5} tint={0.86} className="flex flex-col gap-3 rounded-2xl p-3.5 sm:p-4">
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
          <GlassButton
            type="button"
            size="md"
            material="tinted"
            onClick={handleToggleWishlist}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="w-10 !px-0 bg-neutral-100 text-neutral-900"
            icon={
              <Heart
                className={isSaved ? 'fill-rose-500 text-rose-500' : 'text-neutral-700'}
                aria-hidden="true"
              />
            }
          />

          <GlassButton
            type="button"
            size="md"
            material="tinted"
            onClick={handleAddToBag}
            className="bg-neutral-950 text-white"
            icon={justAdded ? <Check aria-hidden="true" /> : <ShoppingBag aria-hidden="true" />}
            iconPosition="start"
          >
            {justAdded ? 'Added to bag' : 'Add to bag'}
          </GlassButton>
        </div>
      </div>
    </GlassCard>
  )
}
