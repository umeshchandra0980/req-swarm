import type { Metadata } from 'next'
import { CatalogView } from '@/components/catalog/catalog-view'
import { PageHeader } from '@/components/layout/page-header'
import { sortOptions } from '@/lib/catalog'
import type { ProductSegment, SortOption } from '@/types/shop'

export const metadata: Metadata = {
  title: 'All smartphones | Shivamani Mobiles',
  description: 'Compare flagship, mid-range and foldable smartphones from nine leading brands.',
}

const segments: ProductSegment[] = ['flagship', 'mid-range', 'foldable']

interface SmartphonesPageProps {
  searchParams: Promise<{ q?: string; segment?: string; sort?: string }>
}

export default async function SmartphonesPage({ searchParams }: SmartphonesPageProps) {
  const { q = '', segment, sort } = await searchParams
  const query = q.slice(0, 100)
  const initialSegment = segments.find((value) => value === segment) ?? 'all'
  const initialSort: SortOption = sortOptions.find((option) => option.value === sort)?.value ?? 'featured'

  return (
    <>
      <PageHeader
        title="All smartphones"
        description="Compare flagship, mid-range and foldable smartphones from nine leading brands, with honest specifications and clear pricing."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Smartphones' }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 lg:px-8">
        <CatalogView
          key={`${query}|${initialSegment}|${initialSort}`}
          initialQuery={query}
          initialSegment={initialSegment}
          initialSort={initialSort}
        />
      </section>
    </>
  )
}
