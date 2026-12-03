import { formatPrice } from '@/lib/format'

interface CartSummaryProps {
  subtotal: number
  totalMrp: number
}

export function CartSummary({ subtotal, totalMrp }: CartSummaryProps) {
  const savings = Math.max(totalMrp - subtotal, 0)

  return (
    <dl className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
      </div>
      {savings > 0 && (
        <div className="flex justify-between">
          <dt className="text-muted-foreground">You save</dt>
          <dd className="font-medium text-primary tabular-nums">{formatPrice(savings)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Delivery</dt>
        <dd className="font-medium">{subtotal >= 999 ? 'Free' : 'Calculated at checkout'}</dd>
      </div>
      <div className="flex justify-between border-t border-border pt-3 text-base">
        <dt className="font-semibold">Total</dt>
        <dd className="font-semibold tabular-nums">{formatPrice(subtotal)}</dd>
      </div>
    </dl>
  )
}
