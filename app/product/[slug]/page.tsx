import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SectionHeading } from '@/components/home/section-heading'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { ProductCard } from '@/components/shop/product-card'
import { StarRating } from '@/components/shop/star-rating'
import { ProductGallery } from '@/components/product/product-gallery'
import { ProductPurchasePanel } from '@/components/product/product-purchase-panel'
import { ReviewCard } from '@/components/product/review-card'
import { SpecTable } from '@/components/product/spec-table'
import { products } from '@/data/products'
import { reviews } from '@/data/reviews'
import { getBrandName, getProduct, getRelatedProducts } from '@/lib/catalog'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }))
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) return { title: 'Product not found | Shivamani Mobiles' }
  return {
    title: `${product.name} | Shivamani Mobiles`,
    description: product.tagline,
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) notFound()

  const brandName = getBrandName(product.brandSlug)
  const productReviews = reviews.filter((review) => review.productSlug === product.slug)
  const shownReviews = productReviews.length > 0 ? productReviews : reviews.filter((review) => !review.productSlug).slice(0, 3)
  const relatedProducts = getRelatedProducts(product, 4)

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Smartphones', href: '/smartphones' },
            { label: brandName, href: `/brands/${product.brandSlug}` },
            { label: product.name },
          ]}
        />
      </div>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12">
        <ProductGallery image={product.image} name={product.name} />
        <ProductPurchasePanel product={product} />
      </section>

      <section aria-labelledby="details-title" className="mx-auto grid max-w-7xl gap-12 border-t border-border px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="flex flex-col gap-4">
          <h2 id="details-title" className="text-2xl font-semibold tracking-tight">
            About the {product.name}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground text-pretty">{product.description}</p>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Specifications</h2>
          <SpecTable specs={product.specs} />
        </div>
      </section>

      <section aria-labelledby="product-reviews-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h2 id="product-reviews-title" className="text-3xl font-semibold tracking-tight">
              Customer reviews
            </h2>
            <StarRating rating={product.rating} reviewCount={product.reviewCount} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {shownReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section aria-labelledby="related-title" className="mx-auto max-w-7xl px-4 py-14 pb-24 sm:px-6 md:pb-14 lg:px-8">
          <SectionHeading
            id="related-title"
            title="You may also like"
            description="Similar phones from other brands and from the same brand."
          />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {relatedProducts.map((related) => (
              <ProductCard key={related.slug} product={related} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
