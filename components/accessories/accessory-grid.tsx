'use client'

import Image from 'next/image'
import { useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { AddToCartButton } from '@/components/shop/add-to-cart-button'
import { PriceDisplay } from '@/components/shop/price-display'
import { StarRating } from '@/components/shop/star-rating'
import type { Accessory, AccessoryCategory } from '@/types/shop'

const categories: ('All' | AccessoryCategory)[] = ['All', 'Cases', 'Charging', 'Audio', 'Power']

export function AccessoryGrid({ items }: { items: Accessory[] }) {
  const [category, setCategory] = useState<(typeof categories)[number]>('All')
  const visibleItems = category === 'All' ? items : items.filter((item) => item.category === category)

  return (
    <div className="flex flex-col gap-10">
      <div className="overflow-x-auto pb-1">
        <GlassTabs<(typeof categories)[number]>
          aria-label="Filter accessories by category"
          size="md"
          value={category}
          onValueChange={setCategory}
          options={categories.map((option) => ({ value: option, label: option }))}
        />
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
