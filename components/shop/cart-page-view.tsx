'use client'

import Link from 'next/link'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassSlideToConfirm } from '@/components/liquid-glass/glass-slide-to-confirm'
import { toast } from '@/components/liquid-glass/glass-toast'
import { CartLineItem } from '@/components/shop/cart-line-item'
import { CartSummary } from '@/components/shop/cart-summary'
import { useCart } from '@/hooks/use-cart'

export function CartPageView() {
  const { lines, subtotal, totalMrp } = useCart()

  function handleCheckout() {
    toast.info('Checkout is not part of this prototype', {
      description: 'The cart and totals are fully interactive.',
    })
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border border-dashed border-border p-10">
        <p className="text-lg font-semibold">Your cart is empty</p>
        <p className="text-sm text-muted-foreground">Explore the catalogue and add the phone that suits you.</p>
        <GlassButton asChild size="md" material="tinted" className="bg-neutral-950 text-white">
          <Link href="/smartphones">Browse smartphones</Link>
        </GlassButton>
      </div>
    )
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <ul className="flex flex-col">
        {lines.map((line) => (
          <CartLineItem key={line.item.lineId} line={line} />
        ))}
      </ul>

      <aside aria-label="Order summary" className="h-fit rounded-3xl border border-border p-6 lg:sticky lg:top-40">
        <h2 className="pb-4 text-lg font-semibold">Order summary</h2>
        <CartSummary subtotal={subtotal} totalMrp={totalMrp} />
        <div className="mt-6 flex flex-col gap-3">
          <GlassSlideToConfirm
            size="md"
            fillClassName="bg-blue-600 text-white"
            pendingLabel="Checking out"
            successLabel="Order preview"
            resetAfter={2600}
            onConfirm={handleCheckout}
          >
            Slide to checkout
          </GlassSlideToConfirm>
          <GlassButton
            asChild
            size="lg"
            material="tinted"
            className="w-full bg-neutral-100 text-neutral-950"
          >
            <Link href="/smartphones">Continue shopping</Link>
          </GlassButton>
        </div>
      </aside>
    </div>
  )
}
