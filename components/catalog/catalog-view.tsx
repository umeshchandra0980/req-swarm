'use client'

import Link from 'next/link'
import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { CatalogFiltersPanel } from '@/components/catalog/catalog-filters'
import { ProductCard } from '@/components/shop/product-card'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { products } from '@/data/products'
import {
  filterProducts,
  getProductsByBrand,
  sortOptions,
  type CatalogFilters,
} from '@/lib/catalog'
import type { ProductSegment, SortOption } from '@/types/shop'

interface CatalogViewProps {
  initialQuery?: string
  initialSegment?: ProductSegment | 'all'
  initialSort?: SortOption
  lockedBrandSlug?: string
}

function countActiveFilters(filters: CatalogFilters, showBrandFilter: boolean) {
  return (
    (showBrandFilter ? filters.brandSlugs.length : 0) +
    filters.priceRangeIds.length +
    filters.rams.length +
    filters.storages.length +
    (filters.inStockOnly ? 1 : 0) +
    (filters.segment !== 'all' ? 1 : 0)
  )
}

export function CatalogView({
  initialQuery = '',
  initialSegment = 'all',
  initialSort = 'featured',
  lockedBrandSlug,
}: CatalogViewProps) {
  const showBrandFilter = !lockedBrandSlug
  const [filters, setFilters] = useState<CatalogFilters>({
    query: initialQuery,
    brandSlugs: [],
    priceRangeIds: [],
    rams: [],
    storages: [],
    inStockOnly: false,
    segment: initialSegment,
    sort: initialSort,
  })
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)

  const sourceProducts = lockedBrandSlug ? getProductsByBrand(lockedBrandSlug) : products
  const results = filterProducts(sourceProducts, filters)
  const activeCount = countActiveFilters(filters, showBrandFilter)

  function updateFilters(next: Partial<CatalogFilters>) {
    setFilters((current) => ({ ...current, ...next }))
  }

  function resetFilters() {
    setFilters((current) => ({
      ...current,
      query: '',
      brandSlugs: [],
      priceRangeIds: [],
      rams: [],
      storages: [],
      inStockOnly: false,
      segment: 'all',
    }))
  }

  const panelProps = {
    filters,
    showBrandFilter,
    onChange: updateFilters,
    onReset: resetFilters,
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {results.length} {results.length === 1 ? 'smartphone' : 'smartphones'}
            {filters.query && (
              <>
                {' '}
                for <span className="font-medium text-foreground">&ldquo;{filters.query}&rdquo;</span>
              </>
            )}
          </p>
          {filters.query && (
            <Link href="/smartphones" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              Clear search
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            className="rounded-full lg:hidden"
            onClick={() => setIsMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </Button>
          <label className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            <span className="shrink-0">Sort by</span>
            <select
              value={filters.sort}
              onChange={(event) => updateFilters({ sort: event.target.value as SortOption })}
              className="h-9 max-w-full min-w-0 cursor-pointer rounded-full border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[15rem_1fr] xl:gap-14">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-40">
            <CatalogFiltersPanel idPrefix="desktop" {...panelProps} />
          </div>
        </aside>

        <div>
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
              {results.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-3xl border border-dashed border-border p-10">
              <p className="text-lg font-semibold">No smartphones match these filters</p>
              <p className="text-sm text-muted-foreground">Try removing a filter or browse all smartphones.</p>
              <Button variant="outline" className="rounded-full" onClick={resetFilters}>
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </div>

      <Sheet open={isMobileFiltersOpen} onOpenChange={setIsMobileFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-3xl">
          <SheetHeader>
            <SheetTitle>Filter smartphones</SheetTitle>
            <SheetDescription>Refine by brand, price, memory and availability.</SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <CatalogFiltersPanel idPrefix="mobile" {...panelProps} />
          </div>
          <SheetFooter>
            <Button className="h-11 w-full rounded-full" onClick={() => setIsMobileFiltersOpen(false)}>
              Show {results.length} {results.length === 1 ? 'result' : 'results'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
