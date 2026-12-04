'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId, useMemo, useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { products } from '@/data/products'
import { formatPrice } from '@/lib/format'
import { getBrandName, getStartingVariant } from '@/lib/catalog'
import { cn } from '@/lib/utils'

const MAX_SUGGESTIONS = 5

export function SiteSearch({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter()
  const inputId = useId()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const suggestions = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return []
    return products
      .filter((product) => `${getBrandName(product.brandSlug)} ${product.name}`.toLowerCase().includes(term))
      .slice(0, MAX_SUGGESTIONS)
  }, [query])

  const showSuggestions = isFocused && query.trim().length > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = query.trim()
    setIsFocused(false)
    router.push(term ? `/smartphones?q=${encodeURIComponent(term)}` : '/smartphones')
  }

  return (
    <div
      className={cn('relative w-full', className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false)
      }}
    >
      <form role="search" onSubmit={handleSubmit} className="relative">
        <label htmlFor={inputId} className="sr-only">
          Search smartphones
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={inputId}
          type="search"
          autoFocus={autoFocus}
          value={query}
          autoComplete="off"
          placeholder="Search iPhone, Galaxy, OnePlus..."
          aria-controls={listId}
          aria-expanded={showSuggestions}
          onFocus={() => setIsFocused(true)}
          onChange={(event) => setQuery(event.target.value)}
          className="h-10 rounded-full border-border bg-secondary pl-9 focus-visible:bg-background"
        />
      </form>

      {showSuggestions && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
          {suggestions.length > 0 ? (
            <ul id={listId} aria-label="Search suggestions" className="divide-y divide-border">
              {suggestions.map((product) => (
                <li key={product.slug}>
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={() => setIsFocused(false)}
                    className="flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-secondary"
                  >
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                      <Image src={product.image} alt="" fill sizes="40px" className="object-contain p-1" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{product.name}</span>
                      <span className="block text-xs text-muted-foreground">{getBrandName(product.brandSlug)}</span>
                    </span>
                    <span className="text-sm font-medium">{formatPrice(getStartingVariant(product).price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p id={listId} className="px-3 py-4 text-sm text-muted-foreground">
              No matching smartphones. Press enter to browse the full catalogue.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
