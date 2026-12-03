export interface NavLink {
  label: string
  href: string
}

export const siteInfo = {
  name: 'Shivamani Mobiles',
  phone: '+91 98765 43210',
  email: 'care@shivamanimobiles.in',
  address: 'Main Market, Civil Lines, Jaipur, Rajasthan 302006',
  hours: 'Monday to Saturday, 10:00 AM to 9:00 PM',
  announcement: 'Free delivery across India on orders above ₹999. Festive trade-in bonus live now.',
}

export const mainNav: NavLink[] = [
  { label: 'Smartphones', href: '/smartphones' },
  { label: 'Brands', href: '/#brands' },
  { label: 'Accessories', href: '/accessories' },
  { label: 'Offers', href: '/offers' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export const categoryNav: NavLink[] = [
  { label: 'All smartphones', href: '/smartphones' },
  { label: 'Flagships', href: '/smartphones?segment=flagship' },
  { label: 'Mid-range', href: '/smartphones?segment=mid-range' },
  { label: 'Foldables', href: '/smartphones?segment=foldable' },
  { label: 'Latest launches', href: '/smartphones?sort=newest' },
  { label: 'Price: low to high', href: '/smartphones?sort=price-asc' },
]

export const mobileBottomNav: (NavLink & { icon: 'home' | 'grid' | 'tag' | 'heart' | 'bag' })[] = [
  { label: 'Home', href: '/', icon: 'home' },
  { label: 'Shop', href: '/smartphones', icon: 'grid' },
  { label: 'Offers', href: '/offers', icon: 'tag' },
  { label: 'Wishlist', href: '/wishlist', icon: 'heart' },
  { label: 'Cart', href: '/cart', icon: 'bag' },
]

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All smartphones', href: '/smartphones' },
      { label: 'Accessories', href: '/accessories' },
      { label: 'Special offers', href: '/offers' },
      { label: 'Wishlist', href: '/wishlist' },
    ],
  },
  {
    title: 'Brands',
    links: [
      { label: 'Apple', href: '/brands/apple' },
      { label: 'Samsung', href: '/brands/samsung' },
      { label: 'OnePlus', href: '/brands/oneplus' },
      { label: 'Vivo', href: '/brands/vivo' },
      { label: 'Oppo', href: '/brands/oppo' },
      { label: 'Nothing', href: '/brands/nothing' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Contact us', href: '/contact' },
      { label: 'About the store', href: '/about' },
      { label: 'Shopping cart', href: '/cart' },
    ],
  },
]
