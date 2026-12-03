import type { Metadata } from 'next'
import { ContactForm } from '@/components/contact/contact-form'
import { PageHeader } from '@/components/layout/page-header'
import { siteInfo } from '@/data/navigation'

export const metadata: Metadata = {
  title: 'Contact us | Shivamani Mobiles',
  description: 'Get in touch with the Shivamani Mobiles team about products, orders and service.',
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact us"
        description="Questions about a smartphone, an order or a service visit? Send us a message or call the store."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 pb-24 sm:px-6 lg:grid-cols-[1fr_22rem] lg:px-8">
        <ContactForm />
        <aside aria-label="Store details" className="flex h-fit flex-col gap-6 rounded-3xl border border-border p-6 sm:p-8">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Store</p>
            <p className="text-sm text-muted-foreground">{siteInfo.address}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Phone</p>
            <a href={`tel:${siteInfo.phone.replace(/\s/g, '')}`} className="text-sm text-muted-foreground hover:text-foreground">
              {siteInfo.phone}
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Email</p>
            <a href={`mailto:${siteInfo.email}`} className="text-sm text-muted-foreground hover:text-foreground">
              {siteInfo.email}
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Opening hours</p>
            <p className="text-sm text-muted-foreground">{siteInfo.hours}</p>
          </div>
        </aside>
      </section>
    </>
  )
}
