'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, X } from 'lucide-react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupText,
} from '@/components/liquid-glass/glass-button-group'
import { Button } from '@/components/ui/button'
import { useCart, type CartLine } from '@/hooks/use-cart'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'

interface CartLineItemProps {
  line: CartLine
  compact?: boolean
}

export function CartLineItem({ line, compact = false }: CartLineItemProps) {
  const { setQuantity, removeItem } = useCart()
  const { item, details, lineTotal } = line
  const canDecrease = item.quantity > 1
  const canIncrease = item.quantity < 10

  return (
    <li className={cn('flex gap-4 py-4', compact ? 'border-b border-border last:border-b-0' : 'border-b border-border')}>
      <Link
        href={details.href}
        className={cn('relative shrink-0 overflow-hidden rounded-xl bg-secondary', compact ? 'size-20' : 'size-28 sm:size-32')}
      >
        <Image src={details.image} alt={details.name} fill sizes="128px" className="object-contain p-2" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={details.href} className="block truncate text-sm font-semibold hover:text-primary">
              {details.name}
            </Link>
            <p className="truncate text-xs text-muted-foreground">{details.meta}</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${details.name} from cart`}
            onClick={() => removeItem(item.lineId)}
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3">
          <GlassButtonGroup
            size="sm"
            aria-label="Quantity"
            className="bg-neutral-100 text-neutral-950"
          >
            <GlassButtonGroupItem
              disabled={!canDecrease}
              aria-label="Decrease quantity"
              onClick={() => setQuantity(item.lineId, item.quantity - 1)}
            >
              <Minus aria-hidden="true" />
            </GlassButtonGroupItem>
            <GlassButtonGroupText className="w-8 !px-0 tabular-nums" aria-live="polite">
              {item.quantity}
            </GlassButtonGroupText>
            <GlassButtonGroupItem
              disabled={!canIncrease}
              aria-label="Increase quantity"
              onClick={() => setQuantity(item.lineId, item.quantity + 1)}
            >
              <Plus aria-hidden="true" />
            </GlassButtonGroupItem>
          </GlassButtonGroup>
          <p className="text-sm font-semibold tabular-nums">{formatPrice(lineTotal)}</p>
        </div>
      </div>
    </li>
  )
}
