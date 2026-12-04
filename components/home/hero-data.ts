import type { LucideIcon } from 'lucide-react'
import { BatteryCharging, Camera, Cpu, Monitor } from 'lucide-react'
import type { ProductSpecs } from '@/types/shop'

export type ShowcaseBrandSlug = 'apple' | 'samsung' | 'oneplus' | 'nothing'

export interface ShowcaseBrandConfig {
  slug: ShowcaseBrandSlug
  name: string
  modelSlugs: [string, string]
  pairedAccessorySlug: string
}

export interface SpecSpecItem {
  id: keyof Pick<ProductSpecs, 'display' | 'processor' | 'camera' | 'battery'>
  label: string
  icon: LucideIcon
}

export const SHOWCASE_BRANDS: ShowcaseBrandConfig[] = [
  {
    slug: 'apple',
    name: 'Apple',
    modelSlugs: ['iphone-17-pro', 'iphone-air'],
    pairedAccessorySlug: 'wireless-earbuds',
  },
  {
    slug: 'samsung',
    name: 'Samsung',
    modelSlugs: ['galaxy-s25-ultra', 'galaxy-s25'],
    pairedAccessorySlug: 'fast-charger',
  },
  {
    slug: 'oneplus',
    name: 'OnePlus',
    modelSlugs: ['oneplus-13', 'oneplus-13r'],
    pairedAccessorySlug: 'magnetic-power-bank',
  },
  {
    slug: 'nothing',
    name: 'Nothing',
    modelSlugs: ['nothing-phone-3', 'nothing-phone-3a'],
    pairedAccessorySlug: 'clear-case',
  },
]

export const SPEC_ITEMS: SpecSpecItem[] = [
  { id: 'display', label: 'Display', icon: Monitor },
  { id: 'processor', label: 'Processor', icon: Cpu },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'battery', label: 'Battery', icon: BatteryCharging },
]
