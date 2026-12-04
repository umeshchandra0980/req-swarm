import { accessories } from '@/data/accessories'
import { brands } from '@/data/brands'
import { getFeaturedCase } from '@/data/cases'
import { products } from '@/data/products'
import { formatPrice, formatStorage } from '@/lib/format'
import type {
  CartItem,
  CartLineDetails,
  Product,
  ProductSegment,
  ProductVariant,
  SortOption,
} from '@/types/shop'

export const STANDARD_VARIANT_ID = 'standard'

export interface PriceRange {
  id: string
  label: string
  min: number
  max: number
}

export const priceRanges: PriceRange[] = [
  { id: 'under-40k', label: 'Under ₹40,000', min: 0, max: 40000 },
  { id: '40k-70k', label: '₹40,000 to ₹70,000', min: 40000, max: 70000 },
  { id: '70k-100k', label: '₹70,000 to ₹1,00,000', min: 70000, max: 100000 },
  { id: 'above-100k', label: 'Above ₹1,00,000', min: 100000, max: Infinity },
]

export const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Latest launches' },
]

export const segmentLabels: Record<ProductSegment, string> = {
  flagship: 'Flagships',
  'mid-range': 'Mid-range',
  foldable: 'Foldables',
}

export interface CatalogFilters {
  query: string
  brandSlugs: string[]
  priceRangeIds: string[]
  rams: number[]
  storages: number[]
  inStockOnly: boolean
  segment: ProductSegment | 'all'
  sort: SortOption
}

export const availableRams = [...new Set(products.flatMap((p) => p.variants.map((v) => v.ram)))].sort(
  (a, b) => a - b,
)

export const availableStorages = [...new Set(products.flatMap((p) => p.variants.map((v) => v.storage)))].sort(
  (a, b) => a - b,
)

export const getBrand = (slug: string) => brands.find((brand) => brand.slug === slug)

export const getBrandName = (slug: string) => getBrand(slug)?.name ?? ''

export const getProduct = (slug: string) => products.find((product) => product.slug === slug)

export const getAccessory = (slug: string) => accessories.find((item) => item.slug === slug)

export const getProductsByBrand = (brandSlug: string) =>
  products.filter((product) => product.brandSlug === brandSlug)

export function getStartingVariant(product: Product): ProductVariant {
  return product.variants.reduce((lowest, variant) => (variant.price < lowest.price ? variant : lowest))
}

export function getVariant(product: Product, variantId: string) {
  return product.variants.find((variant) => variant.id === variantId) ?? getStartingVariant(product)
}

export function getProductOffers(product: Product) {
  const { price } = getStartingVariant(product)
  const exchangeBonus = Math.round((price * 0.08) / 500) * 500
  const monthlyEmi = Math.ceil(price / 12 / 100) * 100

  return [
    '10% instant discount on HDFC and ICICI credit cards',
    `Exchange bonus up to ${formatPrice(exchangeBonus)}`,
    `No-cost EMI from ${formatPrice(monthlyEmi)} per month`,
  ]
}

export function resolveCartLine(item: CartItem): CartLineDetails | null {
  const product = getProduct(item.slug)
  if (product) {
    const variant = getVariant(product, item.variantId)
    return {
      slug: product.slug,
      name: product.name,
      image: product.image,
      href: `/product/${product.slug}`,
      unitPrice: variant.price,
      unitMrp: variant.mrp,
      meta: [`${variant.ram}GB RAM`, formatStorage(variant.storage), item.colorName].filter(Boolean).join(' · '),
    }
  }

  const accessory = getAccessory(item.slug)
  if (accessory) {
    return {
      slug: accessory.slug,
      name: accessory.name,
      image: accessory.image,
      href: '/accessories',
      unitPrice: accessory.price,
      unitMrp: accessory.mrp,
      meta: accessory.category,
    }
  }

  const featuredCase = getFeaturedCase(item.slug)
  if (featuredCase) {
    const matchedColor = featuredCase.colors.find((c) => c.name === item.colorName)
    return {
      slug: featuredCase.slug,
      name: featuredCase.title,
      image: matchedColor?.image ?? featuredCase.image,
      href: '/accessories',
      unitPrice: featuredCase.price,
      unitMrp: featuredCase.compareAtPrice ?? featuredCase.price,
      meta: [item.variantId !== STANDARD_VARIANT_ID ? item.variantId : '', item.colorName]
        .filter(Boolean)
        .join(' · ') || 'Cases',
    }
  }

  return null
}

function matchesPriceRange(product: Product, rangeIds: string[]) {
  if (rangeIds.length === 0) return true
  const { price } = getStartingVariant(product)
  return priceRanges.some(
    (range) => rangeIds.includes(range.id) && price >= range.min && price < range.max,
  )
}

function sortProducts(list: Product[], sort: SortOption) {
  const sorted = [...list]
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => getStartingVariant(a).price - getStartingVariant(b).price)
    case 'price-desc':
      return sorted.sort((a, b) => getStartingVariant(b).price - getStartingVariant(a).price)
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating)
    case 'newest':
      return sorted.sort((a, b) => b.launchDate.localeCompare(a.launchDate))
    case 'featured':
    default:
      return sorted.sort(
        (a, b) => (a.bestSellerRank ?? Infinity) - (b.bestSellerRank ?? Infinity),
      )
  }
}

export function filterProducts(list: Product[], filters: CatalogFilters) {
  const query = filters.query.trim().toLowerCase()

  const matching = list.filter((product) => {
    const searchable = `${getBrandName(product.brandSlug)} ${product.name} ${product.tagline}`.toLowerCase()
    if (query && !searchable.includes(query)) return false
    if (filters.brandSlugs.length && !filters.brandSlugs.includes(product.brandSlug)) return false
    if (filters.segment !== 'all' && product.segment !== filters.segment) return false
    if (filters.inStockOnly && !product.inStock) return false
    if (!matchesPriceRange(product, filters.priceRangeIds)) return false
    if (filters.rams.length && !product.variants.some((variant) => filters.rams.includes(variant.ram))) {
      return false
    }
    if (
      filters.storages.length &&
      !product.variants.some((variant) => filters.storages.includes(variant.storage))
    ) {
      return false
    }
    return true
  })

  return sortProducts(matching, filters.sort)
}

export const getLatestLaunches = (count: number) =>
  [...products].sort((a, b) => b.launchDate.localeCompare(a.launchDate)).slice(0, count)

export const getTrendingProducts = (count: number) =>
  products
    .filter((product) => product.trendingRank !== undefined)
    .sort((a, b) => (a.trendingRank ?? 0) - (b.trendingRank ?? 0))
    .slice(0, count)

export const getBestSellers = (count: number) =>
  products
    .filter((product) => product.bestSellerRank !== undefined)
    .sort((a, b) => (a.bestSellerRank ?? 0) - (b.bestSellerRank ?? 0))
    .slice(0, count)

export function getRelatedProducts(product: Product, count: number) {
  const sameBrand = products.filter((item) => item.brandSlug === product.brandSlug && item.slug !== product.slug)
  const sameSegment = products.filter(
    (item) => item.segment === product.segment && item.slug !== product.slug && item.brandSlug !== product.brandSlug,
  )
  return [...sameBrand, ...sameSegment].slice(0, count)
}

export const allBrandSlugs = brands.map((brand) => brand.slug)
