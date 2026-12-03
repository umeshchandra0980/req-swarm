import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '@/components/home/section-heading'
import { brands } from '@/data/brands'
import { products } from '@/data/products'
import { getProductsByBrand } from '@/lib/catalog'

export function BrandStrip() {
  return (
    <section aria-labelledby="brands-title" id="brands" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        id="brands-title"
        title="Shop by brand"
        description="Nine trusted names, from camera specialists to flagship performance."
      />
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0">
        {brands.map((brand) => {
          const brandProducts = getProductsByBrand(brand.slug)
          const cover = brandProducts[0] ?? products[0]

          return (
            <li key={brand.slug} className="w-64 shrink-0 snap-start sm:w-72 lg:w-auto">
              <Link
                href={`/brands/${brand.slug}`}
                className="group flex h-full flex-col gap-4 rounded-2xl border border-border p-5 transition-colors hover:border-foreground/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-lg font-semibold tracking-tight">{brand.name}</span>
                    <span className="text-xs text-muted-foreground">{brand.tagline}</span>
                  </div>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
                  <Image
                    src={cover.image}
                    alt={`${cover.name}`}
                    fill
                    sizes="(min-width: 1024px) 30vw, 288px"
                    className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="text-xs text-muted-foreground">
                  {brandProducts.length} {brandProducts.length === 1 ? 'model' : 'models'} available
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
