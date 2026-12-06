'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassSlideToConfirm } from '@/components/liquid-glass/glass-slide-to-confirm'
import { toast } from '@/components/liquid-glass/glass-toast'
import { CartLineItem } from '@/components/shop/cart-line-item'
import { CartSummary } from '@/components/shop/cart-summary'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useCart } from '@/hooks/use-cart'

export function CartDrawer() {
  const { lines, itemCount, subtotal, totalMrp, isOpen, setOpen, closeCart } = useCart()

  function handleCheckout() {
    toast.info('Checkout is not part of this prototype', {
      description: 'Your cart is kept while you keep exploring.',
    })
  }

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Your cart{itemCount > 0 ? ` (${itemCount})` : ''}</SheetTitle>
          <SheetDescription>Review your selections before checking out.</SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
              <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
            </span>
            <p className="text-sm text-muted-foreground">Your cart is empty. Find a smartphone you love.</p>
            <GlassButton
              asChild
              size="md"
              material="tinted"
              className="bg-neutral-950 text-white"
            >
              <Link href="/smartphones" onClick={closeCart}>
                Browse smartphones
              </Link>
            </GlassButton>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-4">
              {lines.map((line) => (
                <CartLineItem key={line.item.lineId} line={line} compact />
              ))}
            </ul>
            <SheetFooter className="border-t border-border bg-background">
              <CartSummary subtotal={subtotal} totalMrp={totalMrp} />
              <GlassSlideToConfirm
                size="md"
                fillClassName="bg-blue-600 text-white"
                pendingLabel="Checking out"
                successLabel="Ready"
                resetAfter={2400}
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
                <Link href="/cart" onClick={closeCart}>
                  View full cart
                </Link>
              </GlassButton>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
