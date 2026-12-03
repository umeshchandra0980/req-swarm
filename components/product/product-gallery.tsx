'use client'

import Image from 'next/image'
import { useState, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

interface GalleryView {
  id: string
  label: string
  style: CSSProperties
}

const views: GalleryView[] = [
  { id: 'front', label: 'Front view', style: {} },
  {
    id: 'angle',
    label: 'Angled view',
    style: { transform: 'perspective(1200px) rotateY(-24deg) scale(0.92)' },
  },
  {
    id: 'detail',
    label: 'Close-up',
    style: { transform: 'scale(1.7)', transformOrigin: '50% 30%' },
  },
]

interface ProductGalleryProps {
  image: string
  name: string
}

export function ProductGallery({ image, name }: ProductGalleryProps) {
  const [activeId, setActiveId] = useState(views[0].id)
  const activeView = views.find((view) => view.id === activeId) ?? views[0]

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-secondary">
        <Image
          key={activeView.id}
          src={image}
          alt={`${name}, ${activeView.label.toLowerCase()}`}
          fill
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-contain p-10 transition-transform duration-500 ease-out"
          style={activeView.style}
        />
      </div>

      <div role="group" aria-label="Product views" className="grid grid-cols-3 gap-3">
        {views.map((view) => {
          const isActive = view.id === activeView.id
          return (
            <button
              key={view.id}
              type="button"
              aria-pressed={isActive}
              aria-label={`Show ${view.label.toLowerCase()}`}
              onClick={() => setActiveId(view.id)}
              className={cn(
                'relative aspect-square overflow-hidden rounded-2xl bg-secondary transition-shadow',
                isActive ? 'ring-2 ring-foreground' : 'ring-1 ring-border hover:ring-foreground/40',
              )}
            >
              <Image src={image} alt="" fill sizes="160px" className="object-contain p-3" />
              <span className="absolute inset-x-0 bottom-0 bg-background/90 py-1 text-center text-[11px] font-medium">
                {view.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
