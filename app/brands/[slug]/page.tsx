import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CatalogView } from '@/components/catalog/catalog-view'
import { PageHeader } from '@/components/layout/page-header'
import { brands } from '@/data/brands'
import { getBrand, getProductsByBrand } from '@/lib/catalog'

interface BrandPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return brands.map((brand) => ({ slug: brand.slug }))
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params
  const brand = getBrand(slug)
  if (!brand) return { title: 'Brand not found | Shivamani Mobiles' }
  return {
    title: `${brand.name} smartphones | Shivamani Mobiles`,
    description: `${brand.name} smartphones at Shivamani Mobiles. ${brand.tagline}.`,
  }
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params
  const brand = getBrand(slug)
  if (!brand) notFound()

  const modelCount = getProductsByBrand(brand.slug).length

  return (
    <>
      <PageHeader
        title={`${brand.name} collection`}
        description={`${brand.tagline}. ${modelCount} ${modelCount === 1 ? 'model' : 'models'} available in store and online.`}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Brands', href: '/#brands' }, { label: brand.name }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 lg:px-8">
        <CatalogView key={brand.slug} lockedBrandSlug={brand.slug} />
      </section>
    </>
  )
}
