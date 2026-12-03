import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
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
          <div className="relative mt-auto m-4 flex max-w-xs flex-col gap-3 rounded-2xl bg-background p-5 shadow-sm sm:m-6 sm:p-6">
            <h2 className="text-xl font-semibold tracking-tight">{tradeIn.title}</h2>
            <p className="text-sm text-muted-foreground text-pretty">{tradeIn.description}</p>
            <Link href="/offers" className={buttonVariants({ size: 'lg', className: 'mt-1 h-10 w-fit rounded-full px-5' })}>
              Check trade-in
            </Link>
          </div>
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
          <div className="relative mt-auto m-4 flex max-w-xs flex-col gap-3 rounded-2xl bg-background p-5 shadow-sm sm:m-6 sm:p-6">
            <h2 className="text-xl font-semibold tracking-tight">{audio.title}</h2>
            <p className="text-sm text-muted-foreground text-pretty">{audio.description}</p>
            <Link
              href="/accessories"
              className={buttonVariants({ variant: 'outline', size: 'lg', className: 'mt-1 h-10 w-fit rounded-full px-5' })}
            >
              Shop audio
            </Link>
          </div>
        </article>
      )}
    </section>
  )
}
