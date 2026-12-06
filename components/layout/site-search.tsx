'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Headphones, Layers, Smartphone } from 'lucide-react'
import { GlassSearch, type GlassSearchItem, type GlassSearchLayer } from '@/components/liquid-glass/glass-search'
import { accessories } from '@/data/accessories'
import { brands } from '@/data/brands'
import { products } from '@/data/products'
import { getBrandName, getStartingVariant } from '@/lib/catalog'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'

export function SiteSearch({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter()

  const layers = useMemo<GlassSearchLayer[]>(
    () => [
      {
        value: 'smartphones',
        label: 'Phones',
        icon: <Smartphone aria-hidden="true" />,
        items: products.map((product) => ({
          value: product.slug,
          label: product.name,
          description: `${getBrandName(product.brandSlug)} · ${formatPrice(getStartingVariant(product).price)}`,
          keywords: [product.brandSlug, getBrandName(product.brandSlug), product.segment, product.tagline],
        })),
      },
      {
        value: 'brands',
        label: 'Brands',
        icon: <Layers aria-hidden="true" />,
        items: brands.map((brand) => ({
          value: brand.slug,
          label: brand.name,
          description: brand.tagline,
          keywords: [brand.slug],
        })),
      },
      {
        value: 'accessories',
        label: 'Gear',
        icon: <Headphones aria-hidden="true" />,
        items: accessories.map((item) => ({
          value: item.slug,
          label: item.name,
          description: `${item.category} · ${formatPrice(item.price)}`,
          keywords: [item.category, item.description],
        })),
      },
    ],
    [],
  )

  function handleAction(item: GlassSearchItem, layer: GlassSearchLayer) {
    if (layer.value === 'smartphones') {
      router.push(`/product/${item.value}`)
      return
    }
    if (layer.value === 'brands') {
      router.push(`/brands/${item.value}`)
      return
    }
    router.push('/accessories')
  }

  return (
    <div className={cn('relative z-50 w-full', className)}>
      <GlassSearch
        label="Search smartphones, brands and accessories"
        placeholder="Search iPhone, Galaxy, OnePlus..."
        tint={0.78}
        tempo="quick"
        arrive={autoFocus}
        layers={layers}
        limit={6}
        empty="No matching items found."
        onAction={handleAction}
        className="w-full"
      />
    </div>
  )
}
