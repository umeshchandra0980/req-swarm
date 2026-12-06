'use client'

import { ShoppingBag } from 'lucide-react'
import { toast } from '@/components/liquid-glass/glass-toast'
import { Button } from '@/components/ui/button'
import { useCart, type CartDraft } from '@/hooks/use-cart'
import { cn } from '@/lib/utils'

interface AddToCartButtonProps {
  draft: CartDraft
  itemName: string
  label?: string
  variant?: 'default' | 'outline'
  size?: 'default' | 'lg'
  className?: string
  disabled?: boolean
  onAdded?: () => void
}

export function AddToCartButton({
  draft,
  itemName,
  label = 'Add to cart',
  variant = 'outline',
  size = 'default',
  className,
  disabled = false,
  onAdded,
}: AddToCartButtonProps) {
  const { addItem, openCart } = useCart()

  function handleClick() {
    addItem(draft)
    onAdded?.()
    toast.success(`${itemName} added to cart`, {
      action: { label: 'View cart', onAction: openCart },
    })
  }

  return (
    <Button
      type="button"
      disabled={disabled}
      variant={variant}
      size={size === 'lg' ? 'lg' : 'default'}
      onClick={handleClick}
      className={cn(size === 'lg' ? 'h-11 px-5 text-sm' : 'h-9 w-full', 'rounded-full', className)}
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      {label}
    </Button>
  )
}
