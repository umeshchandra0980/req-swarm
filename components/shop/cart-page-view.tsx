'use client'

import Link from 'next/link'
import { toast } from 'sonner'
import { CartLineItem } from '@/components/shop/cart-line-item'
import { CartSummary } from '@/components/shop/cart-summary'
import { buttonVariants, Button } from '@/components/ui/button'
import { useCart } from '@/hooks/use-cart'

export function CartPageView() {
  const { lines, subtotal, totalMrp } = useCart()

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border border-dashed border-border p-10">
        <p className="text-lg font-semibold">Your cart is empty</p>
        <p className="text-sm text-muted-foreground">Explore the catalogue and add the phone that suits you.</p>
        <Link href="/smartphones" className={buttonVariants({ variant: 'outline', className: 'rounded-full' })}>
          Browse smartphones
        </Link>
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
          <Button
            className="h-11 w-full rounded-full"
            onClick={() =>
              toast('Checkout is not part of this prototype', {
                description: 'The cart and totals are fully interactive.',
              })
            }
          >
            Proceed to checkout
          </Button>
          <Link
            href="/smartphones"
            className={buttonVariants({ variant: 'ghost', className: 'w-full rounded-full' })}
          >
            Continue shopping
          </Link>
        </div>
      </aside>
    </div>
  )
}
