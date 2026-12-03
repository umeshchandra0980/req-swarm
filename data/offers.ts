import type { Offer } from '@/types/shop'

export const offers: Offer[] = [
  {
    id: 'festive-trade-in',
    title: 'Festive trade-in bonus',
    description: 'Up to ₹15,000 off when you exchange your current smartphone for a new one.',
    validTill: '31 Dec 2026',
    code: 'SHIVATRADE',
    image: '/images/hero/promo-trade-in.png',
  },
  {
    id: 'bank-cashback',
    title: 'Bank instant discount',
    description: '10% instant discount on HDFC and ICICI credit cards on selected flagship phones.',
    validTill: '31 Dec 2026',
    code: 'SHIVABANK10',
  },
  {
    id: 'no-cost-emi',
    title: 'No-cost EMI',
    description: 'Easy monthly plans for up to 12 months on every smartphone in the catalogue.',
    validTill: '31 Jan 2027',
  },
  {
    id: 'audio-bundle',
    title: 'Audio bundle',
    description: 'Get 30% off wireless earbuds when you buy any flagship smartphone.',
    validTill: '28 Feb 2027',
    code: 'SHIVAAUDIO',
    image: '/images/hero/promo-audio.png',
  },
]
