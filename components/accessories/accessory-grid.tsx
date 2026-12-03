'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AddToCartButton } from '@/components/shop/add-to-cart-button'
import { PriceDisplay } from '@/components/shop/price-display'
import { StarRating } from '@/components/shop/star-rating'
import { cn } from '@/lib/utils'
import type { Accessory, AccessoryCategory } from '@/types/shop'

const categories: ('All' | AccessoryCategory)[] = ['All', 'Cases', 'Charging', 'Audio', 'Power']

export function AccessoryGrid({ items }: { items: Accessory[] }) {
  const [category, setCategory] = useState<(typeof categories)[number]>('All')
  const visibleItems = category === 'All' ? items : items.filter((item) => item.category === category)

  return (
    <div className="flex flex-col gap-10">
      <div role="group" aria-label="Filter accessories by category" className="flex flex-wrap gap-2">
        {categories.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={category === option}
            onClick={() => setCategory(option)}
            className={cn(
              'rounded-full border px-4 py-2 text-sm transition-colors',
              category === option
                ? 'border-foreground bg-foreground text-background'
                : 'border-border hover:border-foreground/40',
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {visibleItems.map((item) => (
          <li key={item.slug} className="flex flex-col gap-4">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-contain p-8"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.category}</p>
              <h2 className="text-sm font-semibold sm:text-base">{item.name}</h2>
              <p className="text-sm text-muted-foreground text-pretty">{item.description}</p>
              <StarRating rating={item.rating} reviewCount={item.reviewCount} className="hidden sm:flex" />
              <PriceDisplay price={item.price} mrp={item.mrp} className="mt-auto pt-2" />
              <AddToCartButton draft={{ slug: item.slug }} itemName={item.name} className="mt-2" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
