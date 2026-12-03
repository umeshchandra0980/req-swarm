import type { Metadata } from 'next'
import Image from 'next/image'
import { CopyCodeButton } from '@/components/offers/copy-code-button'
import { PageHeader } from '@/components/layout/page-header'
import { offers } from '@/data/offers'

export const metadata: Metadata = {
  title: 'Special offers | Shivamani Mobiles',
  description: 'Trade-in bonuses, bank discounts, no-cost EMI and audio bundles on smartphones.',
}

export default function OffersPage() {
  return (
    <>
      <PageHeader
        title="Special offers"
        description="Stack a trade-in bonus, a bank discount or a no-cost EMI plan. Terms apply to each offer."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Offers' }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 lg:px-8">
        <ul className="grid gap-4 md:grid-cols-2">
          {offers.map((offer, index) => (
            <li
              key={offer.id}
              className={
                index === 0 ? 'flex flex-col overflow-hidden rounded-3xl border border-border md:col-span-2 md:flex-row' : 'flex flex-col overflow-hidden rounded-3xl border border-border'
              }
            >
              {offer.image && (
                <div className="relative aspect-[4/3] bg-secondary md:aspect-auto md:w-1/2">
                  <Image
                    src={offer.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="flex flex-col gap-3">
                  <h2 className="text-2xl font-semibold tracking-tight">{offer.title}</h2>
                  <p className="text-base leading-relaxed text-muted-foreground text-pretty">{offer.description}</p>
                  <p className="text-xs text-muted-foreground">Valid till {offer.validTill}</p>
                </div>
                {offer.code && <CopyCodeButton code={offer.code} />}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
