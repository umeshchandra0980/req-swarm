import type { Metadata } from 'next'
import { WishlistView } from '@/components/shop/wishlist-view'
import { PageHeader } from '@/components/layout/page-header'

export const metadata: Metadata = {
  title: 'Wishlist | Shivamani Mobiles',
  description: 'Smartphones you have saved for later.',
}

export default function WishlistPage() {
  return (
    <>
      <PageHeader
        title="Your wishlist"
        description="Save smartphones you are considering and come back to them when you are ready."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Wishlist' }]}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:px-8">
        <WishlistView />
      </section>
    </>
  )
}
