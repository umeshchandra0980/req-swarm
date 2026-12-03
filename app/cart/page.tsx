import type { Metadata } from 'next'
import { CartPageView } from '@/components/shop/cart-page-view'
import { PageHeader } from '@/components/layout/page-header'

export const metadata: Metadata = {
  title: 'Shopping cart | Shivamani Mobiles',
  description: 'Review the smartphones and accessories in your cart.',
}

export default function CartPage() {
  return (
    <>
      <PageHeader
        title="Shopping cart"
        description="Adjust quantities or remove items before you check out."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Cart' }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:px-8">
        <CartPageView />
      </section>
    </>
  )
}
