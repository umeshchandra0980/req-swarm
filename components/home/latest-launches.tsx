import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/home/section-heading'
import { PriceDisplay } from '@/components/shop/price-display'
import { getBrandName, getLatestLaunches, getStartingVariant } from '@/lib/catalog'
import { formatLaunchDate } from '@/lib/format'

export function LatestLaunches() {
  const [featured, ...rest] = getLatestLaunches(4)
  const featuredVariant = getStartingVariant(featured)

  return (
    <section aria-labelledby="launches-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        id="launches-title"
        title="Latest launches"
        description="The newest arrivals, ready for pickup or delivery across India."
        action={{ label: 'All launches', href: '/smartphones?sort=newest' }}
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Link
          href={`/product/${featured.slug}`}
          className="group flex flex-col justify-between gap-8 overflow-hidden rounded-3xl bg-secondary p-6 sm:p-10"
        >
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {getBrandName(featured.brandSlug)} · Launched {formatLaunchDate(featured.launchDate)}
            </p>
            <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">{featured.name}</h3>
            <p className="max-w-sm text-base text-muted-foreground text-pretty">{featured.tagline}</p>
          </div>
          <div className="relative aspect-[4/3] w-full">
            <Image
              src={featured.image}
              alt={featured.name}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <PriceDisplay price={featuredVariant.price} mrp={featuredVariant.mrp} size="lg" />
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              View details
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <ul className="flex flex-col divide-y divide-border rounded-3xl border border-border">
          {rest.map((product) => {
            const variant = getStartingVariant(product)
            return (
              <li key={product.slug}>
                <Link href={`/product/${product.slug}`} className="flex items-center gap-5 p-5 transition-colors hover:bg-secondary sm:p-6">
                  <span className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-secondary">
                    <Image src={product.image} alt={product.name} fill sizes="96px" className="object-contain p-2" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">{formatLaunchDate(product.launchDate)}</span>
                    <span className="truncate text-base font-semibold">{product.name}</span>
                    <PriceDisplay price={variant.price} mrp={variant.mrp} />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
