import { ProductCard } from '@/components/shop/product-card'
import { SectionHeading } from '@/components/home/section-heading'
import type { Product } from '@/types/shop'

interface ProductShowcaseProps {
  id: string
  title: string
  description: string
  products: Product[]
  actionHref?: string
}

export function ProductShowcase({ id, title, description, products, actionHref }: ProductShowcaseProps) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        id={id}
        title={title}
        description={description}
        action={actionHref ? { label: 'View all', href: actionHref } : undefined}
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {products.map((product, index) => (
          <ProductCard key={product.slug} product={product} priority={index < 2} />
        ))}
      </div>
    </section>
  )
}
