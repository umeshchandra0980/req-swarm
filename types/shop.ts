export type ProductSegment = 'flagship' | 'mid-range' | 'foldable'

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'

export interface Brand {
  slug: string
  name: string
  tagline: string
}

export interface ProductColor {
  name: string
  hex: string
}

export interface ProductVariant {
  id: string
  ram: number
  storage: number
  price: number
  mrp: number
}

export interface ProductSpecs {
  display: string
  processor: string
  camera: string
  battery: string
  software: string
  weight: string
}

export interface Product {
  slug: string
  name: string
  brandSlug: string
  segment: ProductSegment
  image: string
  tagline: string
  description: string
  launchDate: string
  rating: number
  reviewCount: number
  inStock: boolean
  badge?: string
  trendingRank?: number
  bestSellerRank?: number
  colors: ProductColor[]
  variants: ProductVariant[]
  highlights: string[]
  specs: ProductSpecs
}

export type AccessoryCategory = 'Cases' | 'Charging' | 'Audio' | 'Power'

export interface Accessory {
  slug: string
  name: string
  category: AccessoryCategory
  image: string
  description: string
  price: number
  mrp: number
  rating: number
  reviewCount: number
}

export interface Review {
  id: string
  name: string
  city: string
  rating: number
  title: string
  body: string
  date: string
  productSlug?: string
}

export interface Offer {
  id: string
  title: string
  description: string
  validTill: string
  code?: string
  image?: string
}

export interface CartItem {
  lineId: string
  slug: string
  variantId: string
  colorName: string
  quantity: number
}

export interface CartLineDetails {
  slug: string
  name: string
  image: string
  href: string
  unitPrice: number
  unitMrp: number
  meta: string
}
