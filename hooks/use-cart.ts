'use client'

import useSWR, { mutate } from 'swr'
import { resolveCartLine, STANDARD_VARIANT_ID } from '@/lib/catalog'
import type { CartItem, CartLineDetails } from '@/types/shop'

const CART_KEY = 'shop:cart'
const CART_OPEN_KEY = 'shop:cart-open'
const MAX_QUANTITY_PER_LINE = 10

export interface CartDraft {
  slug: string
  variantId?: string
  colorName?: string
  quantity?: number
}

export interface CartLine {
  item: CartItem
  details: CartLineDetails
  lineTotal: number
  lineMrp: number
}

const clampQuantity = (quantity: number) =>
  Math.min(Math.max(Math.round(quantity), 1), MAX_QUANTITY_PER_LINE)

function buildLineId({ slug, variantId, colorName }: Pick<CartItem, 'slug' | 'variantId' | 'colorName'>) {
  return [slug, variantId, colorName].join('|')
}

export function useCart() {
  const { data: items = [] } = useSWR<CartItem[]>(CART_KEY, null, { fallbackData: [] })
  const { data: isOpen = false } = useSWR<boolean>(CART_OPEN_KEY, null, { fallbackData: false })

  const lines: CartLine[] = items.flatMap((item) => {
    const details = resolveCartLine(item)
    if (!details) return []
    return [
      {
        item,
        details,
        lineTotal: details.unitPrice * item.quantity,
        lineMrp: details.unitMrp * item.quantity,
      },
    ]
  })

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const totalMrp = lines.reduce((sum, line) => sum + line.lineMrp, 0)
  const itemCount = lines.reduce((sum, line) => sum + line.item.quantity, 0)

  function addItem(draft: CartDraft) {
    const candidate: CartItem = {
      lineId: '',
      slug: draft.slug,
      variantId: draft.variantId ?? STANDARD_VARIANT_ID,
      colorName: draft.colorName ?? '',
      quantity: clampQuantity(draft.quantity ?? 1),
    }
    const lineId = buildLineId(candidate)

    mutate<CartItem[]>(
      CART_KEY,
      (current = []) => {
        const existing = current.find((item) => item.lineId === lineId)
        if (!existing) return [...current, { ...candidate, lineId }]
        return current.map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: clampQuantity(item.quantity + candidate.quantity) }
            : item,
        )
      },
      { revalidate: false },
    )
  }

  function setQuantity(lineId: string, quantity: number) {
    mutate<CartItem[]>(
      CART_KEY,
      (current = []) =>
        current.map((item) => (item.lineId === lineId ? { ...item, quantity: clampQuantity(quantity) } : item)),
      { revalidate: false },
    )
  }

  function removeItem(lineId: string) {
    mutate<CartItem[]>(CART_KEY, (current = []) => current.filter((item) => item.lineId !== lineId), {
      revalidate: false,
    })
  }

  function setOpen(open: boolean) {
    mutate(CART_OPEN_KEY, open, { revalidate: false })
  }

  return {
    lines,
    itemCount,
    subtotal,
    totalMrp,
    isOpen,
    addItem,
    setQuantity,
    removeItem,
    openCart: () => setOpen(true),
    closeCart: () => setOpen(false),
    setOpen,
  }
}
