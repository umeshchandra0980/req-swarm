'use client'

import useSWR, { mutate } from 'swr'

const WISHLIST_KEY = 'shop:wishlist'

export function useWishlist() {
  const { data: slugs = [] } = useSWR<string[]>(WISHLIST_KEY, null, { fallbackData: [] })

  function toggle(slug: string) {
    mutate<string[]>(
      WISHLIST_KEY,
      (current = []) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]),
      { revalidate: false },
    )
  }

  return {
    slugs,
    count: slugs.length,
    has: (slug: string) => slugs.includes(slug),
    toggle,
  }
}
