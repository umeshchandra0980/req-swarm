import Image from 'next/image'
import Link from 'next/link'
import { SectionHeading } from '@/components/home/section-heading'
import { PriceDisplay } from '@/components/shop/price-display'
import { accessories } from '@/data/accessories'

export function AccessoriesShowcase() {
  return (
    <section aria-labelledby="accessories-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        id="accessories-title"
        title="Smartphone accessories"
        description="Cases, chargers, audio and power, chosen to pair with every phone in the catalogue."
        action={{ label: 'All accessories', href: '/accessories' }}
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {accessories.map((item) => (
          <Link key={item.slug} href="/accessories" className="group flex flex-col gap-4">
            <span className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-contain p-8 transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.category}</span>
              <span className="text-sm font-semibold group-hover:text-primary sm:text-base">{item.name}</span>
              <PriceDisplay price={item.price} mrp={item.mrp} className="pt-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
