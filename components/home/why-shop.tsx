import { BadgeCheck, Headset, RefreshCcw, Truck, type LucideIcon } from 'lucide-react'

interface Reason {
  icon: LucideIcon
  title: string
  description: string
}

const reasons: Reason[] = [
  {
    icon: Truck,
    title: 'Free delivery',
    description: 'Free shipping on orders above ₹999, with live tracking on every parcel.',
  },
  {
    icon: BadgeCheck,
    title: 'Genuine products',
    description: 'Every device is sourced with its original box, invoice and manufacturer warranty.',
  },
  {
    icon: RefreshCcw,
    title: 'Easy trade-in',
    description: 'Get an instant valuation on your current phone and apply it at checkout.',
  },
  {
    icon: Headset,
    title: 'Advice that is honest',
    description: 'Our specialists compare models on the features you actually use every day.',
  },
]

export function WhyShop() {
  return (
    <section aria-labelledby="why-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 id="why-title" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Why shop with Shivamani Mobiles
      </h2>
      <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {reasons.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex flex-col gap-4 border-t border-border pt-6">
            <Icon className="size-6 text-primary" aria-hidden="true" />
            <h3 className="text-base font-semibold">{title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
