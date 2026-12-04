export interface CaseColorOption {
  name: string
  swatchBg: string
  isTransparent?: boolean
  image: string
}

export interface CaseProduct {
  slug: string
  title: string
  image: string
  hoverImage: string
  price: number
  compareAtPrice?: number
  models: string[]
  colors: CaseColorOption[]
  extraColorCount?: number
  tabs: ('best-selling' | 'new-arrivals')[]
}

const DEFAULT_IPHONE_MODELS = [
  'iPhone 17 Pro Max',
  'iPhone 17 Pro',
  'iPhone 17 Air',
  'iPhone 17',
  'iPhone 16 Pro Max',
  'iPhone 16 Pro',
  'iPhone 16',
  'iPhone 15 Pro Max',
  'iPhone 15',
  'iPhone 14',
  'iPhone 13',
]

export const featuredCases: CaseProduct[] = [
  {
    slug: 'ihusle-anti-yellow-case-verion-2',
    title: 'OG Anti Yellow Case Version 2',
    image: '/images/cases/og-v2.webp',
    hoverImage: '/images/cases/og-v2-alt.png',
    price: 1499,
    models: DEFAULT_IPHONE_MODELS,
    colors: [],
    tabs: ['best-selling'],
  },
  {
    slug: 'ihusle-monster-case',
    title: 'Monster Case',
    image: '/images/cases/monster.webp',
    hoverImage: '/images/cases/monster-alt.png',
    price: 1699,
    compareAtPrice: 2499,
    models: DEFAULT_IPHONE_MODELS,
    colors: [
      {
        name: 'Black',
        swatchBg: 'rgb(0, 0, 0)',
        image: '/images/cases/monster-black.png',
      },
      {
        name: 'Black & Grey',
        swatchBg: 'rgb(128, 128, 128)',
        image: '/images/cases/monster-grey.png',
      },
      {
        name: 'Black & Cream',
        swatchBg: 'linear-gradient(135deg, #111111 50%, #e5e0d5 50%)',
        image: '/images/cases/monster-cream.png',
      },
    ],
    extraColorCount: 4,
    tabs: ['best-selling'],
  },
  {
    slug: 'og-ihulse-transparent-case-version-1',
    title: 'Hybrid Crystal Clear Case',
    image: '/images/cases/hybrid-clear.webp',
    hoverImage: '/images/cases/hybrid-clear-alt.png',
    price: 1299,
    compareAtPrice: 1999,
    models: DEFAULT_IPHONE_MODELS,
    colors: [],
    tabs: ['best-selling'],
  },
  {
    slug: 'og-version-3-anti-yellow-case-with-stand',
    title: 'OG Version 3 Anti Yellow Case with Stand',
    image: '/images/cases/v3.webp',
    hoverImage: '/images/cases/v3-alt.png',
    price: 1699,
    models: DEFAULT_IPHONE_MODELS,
    colors: [
      {
        name: 'Silver',
        swatchBg: 'rgb(211, 211, 211)',
        image: '/images/cases/v3.webp',
      },
      {
        name: 'Black',
        swatchBg: 'rgb(0, 0, 0)',
        image: '/images/cases/v3-black.png',
      },
      {
        name: 'Orange',
        swatchBg: 'rgb(255, 138, 0)',
        image: '/images/cases/v3-alt.png',
      },
    ],
    tabs: ['best-selling', 'new-arrivals'],
  },
  {
    slug: 'ihusle-hybrid-2-case',
    title: 'Hybrid 2.0 Case',
    image: '/images/cases/hybrid-2.webp',
    hoverImage: '/images/cases/hybrid-2-black.png',
    price: 1699,
    compareAtPrice: 2300,
    models: DEFAULT_IPHONE_MODELS,
    colors: [
      {
        name: 'Black',
        swatchBg: 'rgb(0, 0, 0)',
        image: '/images/cases/hybrid-2-black.png',
      },
      {
        name: 'Blue',
        swatchBg: 'rgb(0, 91, 211)',
        image: '/images/cases/hybrid-2-blue.png',
      },
    ],
    tabs: ['best-selling'],
  },
  {
    slug: 'og-anti-yellow-case-version-4',
    title: 'OG Anti Yellow Case Version 4',
    image: '/images/cases/v4.png',
    hoverImage: '/images/cases/v4-alt.png',
    price: 1699,
    models: DEFAULT_IPHONE_MODELS,
    colors: [
      {
        name: 'Black',
        swatchBg: 'rgb(0, 0, 0)',
        image: '/images/cases/v4.png',
      },
      {
        name: 'Navy',
        swatchBg: 'rgb(40, 32, 153)',
        image: '/images/cases/v4-navy.png',
      },
      {
        name: 'Transparent',
        swatchBg: 'rgba(243, 244, 246, 0.9)',
        isTransparent: true,
        image: '/images/cases/v4-alt.png',
      },
    ],
    tabs: ['new-arrivals'],
  },
  {
    slug: 'og-anti-yellow-case-version-5',
    title: 'OG Anti Yellow Case Version 5',
    image: '/images/cases/v5.png',
    hoverImage: '/images/cases/v5-alt.png',
    price: 1999,
    compareAtPrice: 2999,
    models: DEFAULT_IPHONE_MODELS,
    colors: [
      {
        name: 'Black',
        swatchBg: 'rgb(0, 0, 0)',
        image: '/images/cases/v5-black.png',
      },
      {
        name: 'Navy',
        swatchBg: 'rgb(40, 32, 153)',
        image: '/images/cases/v5-navy.png',
      },
      {
        name: 'Transparent',
        swatchBg: 'rgba(243, 244, 246, 0.9)',
        isTransparent: true,
        image: '/images/cases/v5-transparent.png',
      },
    ],
    tabs: ['new-arrivals'],
  },
  {
    slug: 'ihusle-monster-2-0-case',
    title: 'Monster 2.0 Case',
    image: '/images/cases/monster-2.webp',
    hoverImage: '/images/cases/monster-2-alt.png',
    price: 1999,
    compareAtPrice: 2500,
    models: DEFAULT_IPHONE_MODELS,
    colors: [
      {
        name: 'Black',
        swatchBg: 'rgb(0, 0, 0)',
        image: '/images/cases/monster-2-black.png',
      },
      {
        name: 'Blue',
        swatchBg: 'rgb(0, 91, 211)',
        image: '/images/cases/monster-2-blue.png',
      },
      {
        name: 'Black Transparent',
        swatchBg: 'linear-gradient(135deg, #111111 50%, #d1d5db 50%)',
        image: '/images/cases/monster-2-transparent.png',
      },
    ],
    tabs: ['new-arrivals'],
  },
]

export const getFeaturedCase = (slug: string) =>
  featuredCases.find((item) => item.slug === slug)
