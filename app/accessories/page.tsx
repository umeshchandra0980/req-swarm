import type { Metadata } from 'next'
import { AccessoryGrid } from '@/components/accessories/accessory-grid'
import { PageHeader } from '@/components/layout/page-header'
import { accessories } from '@/data/accessories'

export const metadata: Metadata = {
  title: 'Accessories | Shivamani Mobiles',
  description: 'Cases, chargers, audio and power accessories for your smartphone.',
}

export default function AccessoriesPage() {
  return (
    <>
      <PageHeader
        title="Accessories"
        description="Protection, charging, audio and power, selected to pair with the smartphones in our catalogue."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Accessories' }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 lg:px-8">
        <AccessoryGrid items={accessories} />
      </section>
    </>
  )
}
