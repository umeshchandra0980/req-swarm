import { NewsletterForm } from '@/components/home/newsletter-form'

export function NewsletterSection() {
  return (
    <section aria-labelledby="newsletter-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 rounded-3xl border border-border p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-lg flex-col gap-3">
          <h2 id="newsletter-title" className="text-3xl font-semibold tracking-tight text-balance">
            First to know about every launch
          </h2>
          <p className="text-base text-muted-foreground text-pretty">
            Join the list for early access to new phones, members-only trade-in bonuses and weekend deals.
          </p>
        </div>
        <NewsletterForm />
      </div>
    </section>
  )
}
