const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatPrice(amount: number) {
  return rupees.format(amount)
}

export function discountPercent(price: number, mrp: number) {
  if (mrp <= price) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}

export function formatStorage(gb: number) {
  return gb >= 1024 ? `${gb / 1024}TB` : `${gb}GB`
}

export function formatLaunchDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
