import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { PageHeader } from '@/components/layout/page-header'
import { siteInfo } from '@/data/navigation'

export const metadata: Metadata = {
  title: 'About us | Shivamani Mobiles',
  description: 'The story, values and visiting details of Shivamani Mobiles.',
}

const values = [
  {
    title: 'Advice before the sale',
    body: 'We ask how you use your phone and recommend only what fits, even when a cheaper model is the better choice.',
  },
  {
    title: 'Genuine stock only',
    body: 'Every device arrives with its original packaging, invoice and manufacturer warranty, with no grey-market units.',
  },
  {
    title: 'Service that lasts',
    body: 'Screen replacements, battery checks and data transfers are handled by our in-house technicians after purchase.',
  },
]

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Shivamani Mobiles"
        description="A neighbourhood smartphone store that grew into a trusted name for premium phones, careful advice and reliable after-sale care."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary">
          <Image
            src="/images/hero/flagship-lineup.png"
            alt="Flagship smartphones displayed side by side in the store"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-6">
          <h2 className="text-3xl font-semibold tracking-tight text-balance">
            Technology, explained in plain language.
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground text-pretty">
            Shivamani Mobiles began with a single counter and a simple idea: a smartphone is a daily companion, so the
            choice should be clear and the buying experience should feel calm. Today we carry flagship and mid-range
            phones from nine brands, and we still test every recommendation ourselves before we make it.
          </p>
          <p className="text-base leading-relaxed text-muted-foreground text-pretty">
            Our online store uses the same catalogue, prices and warranty promise as our showroom, so you can start
            research online and finish in person, or the other way round.
          </p>
        </div>
      </section>

      <section aria-labelledby="values-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="values-title" className="pb-10 text-3xl font-semibold tracking-tight">
          What we stand for
        </h2>
        <ul className="grid gap-10 md:grid-cols-3">
          {values.map((value) => (
            <li key={value.title} className="flex flex-col gap-3 border-t border-border pt-6">
              <h3 className="text-lg font-semibold">{value.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{value.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="visit-title" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 md:pb-20 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl border border-border p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <h2 id="visit-title" className="text-2xl font-semibold tracking-tight">
              Visit the store
            </h2>
            <p className="text-sm text-muted-foreground">{siteInfo.address}</p>
            <p className="text-sm text-muted-foreground">{siteInfo.hours}</p>
          </div>
          <GlassButton asChild size="lg" material="tinted" className="w-fit bg-neutral-950 text-white">
            <Link href="/contact">Contact the team</Link>
          </GlassButton>
        </div>
      </section>
    </>
  )
}
