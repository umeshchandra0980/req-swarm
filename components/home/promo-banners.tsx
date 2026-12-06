import Image from 'next/image'
import Link from 'next/link'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { offers } from '@/data/offers'

export function PromoBanners() {
  const tradeIn = offers.find((offer) => offer.id === 'festive-trade-in')
  const audio = offers.find((offer) => offer.id === 'audio-bundle')

  return (
    <section aria-label="Promotions" className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 md:grid-cols-2 lg:px-8">
      {tradeIn?.image && (
        <article className="relative flex min-h-80 overflow-hidden rounded-3xl bg-secondary sm:min-h-96">
          <Image
            src={tradeIn.image}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-[center_60%]"
          />
          <GlassCard
            blur={5}
            tint={0.82}
            className="relative mt-auto m-4 flex max-w-xs flex-col gap-3 rounded-2xl p-5 sm:m-6 sm:p-6"
          >
            <h2 className="text-xl font-semibold tracking-tight">{tradeIn.title}</h2>
            <p className="text-sm text-neutral-700 text-pretty">{tradeIn.description}</p>
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              className="mt-1 w-fit bg-neutral-950 text-white"
            >
              <Link href="/offers">Check trade-in</Link>
            </GlassButton>
          </GlassCard>
        </article>
      )}
      {audio?.image && (
        <article className="relative flex min-h-80 overflow-hidden rounded-3xl bg-secondary sm:min-h-96">
          <Image
            src={audio.image}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-[center_40%]"
          />
          <GlassCard
            blur={5}
            tint={0.82}
            className="relative mt-auto m-4 flex max-w-xs flex-col gap-3 rounded-2xl p-5 sm:m-6 sm:p-6"
          >
            <h2 className="text-xl font-semibold tracking-tight">{audio.title}</h2>
            <p className="text-sm text-neutral-700 text-pretty">{audio.description}</p>
            <GlassButton asChild size="lg" tint={0.45} className="mt-1 w-fit">
              <Link href="/accessories">Shop audio</Link>
            </GlassButton>
          </GlassCard>
        </article>
      )}
    </section>
  )
}
