import { discountPercent, formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'

interface PriceDisplayProps {
  price: number
  mrp: number
  size?: 'sm' | 'lg'
  className?: string
}

export function PriceDisplay({ price, mrp, size = 'sm', className }: PriceDisplayProps) {
  const discount = discountPercent(price, mrp)

  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span className={cn('font-semibold tracking-tight', size === 'lg' ? 'text-3xl' : 'text-base')}>
        {formatPrice(price)}
      </span>
      {mrp > price && (
        <s className={cn('text-muted-foreground', size === 'lg' ? 'text-base' : 'text-xs')}>{formatPrice(mrp)}</s>
      )}
      {discount > 0 && (
        <span className={cn('font-medium text-primary', size === 'lg' ? 'text-sm' : 'text-xs')}>{discount}% off</span>
      )}
    </div>
  )
}
