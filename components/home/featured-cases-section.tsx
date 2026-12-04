'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { motion, MotionConfig } from 'framer-motion'
import { Check, Search, ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { featuredCases, type CaseProduct } from '@/data/cases'
import { useCart } from '@/hooks/use-cart'

type CollectionTab = 'best-selling' | 'new-arrivals'

function formatCasePrice(amount: number) {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

interface CaseCardProps {
  product: CaseProduct
  selectedColorIndex: number | null
  onSelectColor: (index: number) => void
  onOpenQuickView: (product: CaseProduct) => void
}

function CaseCard({
  product,
  selectedColorIndex,
  onSelectColor,
  onOpenQuickView,
}: CaseCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const activeColor =
    selectedColorIndex !== null ? product.colors[selectedColorIndex] : null

  const displayImage = activeColor
    ? activeColor.image
    : isHovered
      ? product.hoverImage
      : product.image

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex h-full flex-col"
    >
      {/* Square Product Media Box */}
      <div className="group relative aspect-square w-full overflow-hidden rounded-xl bg-[#f3f5f8]">
        <Image
          src={displayImage}
          alt={
            activeColor ? `${product.title} - ${activeColor.name}` : product.title
          }
          fill
          sizes="(min-width: 1024px) 19vw, (min-width: 768px) 24vw, 48vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Top-Left SALE Badge */}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#e62e50] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
            SALE
          </span>
        )}

        {/* Top-Right Quick View Magnifier */}
        <button
          type="button"
          onClick={() => onOpenQuickView(product)}
          aria-label={`Quick view ${product.title}`}
          className="absolute top-2.5 right-2.5 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-[#0a0a0a] text-white shadow-sm transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] focus-visible:ring-offset-2 sm:size-9"
        >
          <Search className="size-3.5 sm:size-4" aria-hidden="true" />
        </button>

        {/* Bottom-Centered "Choose options" Pill */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
          <button
            type="button"
            onClick={() => onOpenQuickView(product)}
            className="pointer-events-auto inline-flex h-9 w-full max-w-[230px] cursor-pointer items-center justify-center rounded-full bg-[#0a0a0a] px-4 text-xs font-medium text-white shadow-md transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] focus-visible:ring-offset-2 sm:h-10 sm:text-[13px]"
          >
            Choose options
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col items-center pt-3 text-center">
        <button
          type="button"
          onClick={() => onOpenQuickView(product)}
          className="cursor-pointer text-[12px] leading-snug font-medium tracking-[0.015em] text-[#111] uppercase transition-colors hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] sm:text-[13px]"
        >
          {product.title}
        </button>

        {/* Price Row */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[12px] tabular-nums sm:text-[13px]">
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <>
              <s className="text-[#6b7280]">
                {formatCasePrice(product.compareAtPrice)}
              </s>
              <span className="font-medium text-[#e62e50]">
                {formatCasePrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-[#4b5563]">
              {formatCasePrice(product.price)}
            </span>
          )}
        </div>

        {/* Color Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-2.5 flex w-full flex-col items-center border-t border-neutral-200/80 pt-2">
            <span className="text-[11px] font-medium text-[#374151]">
              Color
            </span>
            <div
              role="radiogroup"
              aria-label={`Select color for ${product.title}`}
              className="mt-1.5 flex flex-wrap items-center justify-center gap-2"
            >
              {product.colors.map((color, idx) => {
                const isSelected =
                  selectedColorIndex !== null
                    ? selectedColorIndex === idx
                    : idx === 0
                return (
                  <button
                    key={color.name}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={color.name}
                    title={color.name}
                    onClick={() => onSelectColor(idx)}
                    className={`relative flex size-6 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] focus-visible:ring-offset-1 ${
                      isSelected
                        ? 'ring-[1.5px] ring-[#111] ring-offset-2'
                        : 'border border-neutral-300'
                    }`}
                    style={{ background: color.swatchBg }}
                  >
                    {color.isTransparent && (
                      <span className="size-2.5 rounded-full border border-neutral-400/70 bg-white/60" />
                    )}
                  </button>
                )
              })}

              {product.extraColorCount && (
                <button
                  type="button"
                  onClick={() => onOpenQuickView(product)}
                  aria-label={`View ${product.extraColorCount} more colors for ${product.title}`}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-[10px] font-medium text-[#111] transition-colors hover:border-[#111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111]"
                >
                  +{product.extraColorCount}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export function FeaturedCasesSection() {
  const { addItem, openCart } = useCart()
  const [activeTab, setActiveTab] = useState<CollectionTab>('best-selling')
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({})
  const [quickViewProduct, setQuickViewProduct] = useState<CaseProduct | null>(
    null,
  )
  const [modalModel, setModalModel] = useState<string>('iPhone 17 Pro Max')
  const [modalColorIdx, setModalColorIdx] = useState<number>(0)
  const [modalAdded, setModalAdded] = useState(false)

  const visibleProducts = useMemo(
    () => featuredCases.filter((item) => item.tabs.includes(activeTab)),
    [activeTab],
  )

  const handleOpenQuickView = (product: CaseProduct) => {
    setQuickViewProduct(product)
    setModalModel(product.models[0] ?? 'iPhone 17 Pro Max')
    setModalColorIdx(selectedColors[product.slug] ?? 0)
    setModalAdded(false)
  }

  const handleModalAddToCart = () => {
    if (!quickViewProduct) return
    const chosenColor =
      quickViewProduct.colors[modalColorIdx]?.name ?? 'Clear / Standard'
    addItem({
      slug: quickViewProduct.slug,
      variantId: modalModel,
      colorName: chosenColor,
      quantity: 1,
    })
    setModalAdded(true)
    window.setTimeout(() => setModalAdded(false), 1500)
    toast.success(`${quickViewProduct.title} (${modalModel}) added to cart`, {
      action: { label: 'View cart', onClick: openCart },
    })
  }

  const quickViewColor =
    quickViewProduct?.colors[modalColorIdx] ?? quickViewProduct?.colors[0]
  const quickViewImage =
    quickViewColor?.image ?? quickViewProduct?.image ?? '/images/cases/og-v2.webp'

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="featured-cases-heading"
        className="w-full bg-white py-8 md:py-12"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {/* Header Block */}
          <div className="flex flex-col items-center text-center">
            <p className="text-[11px] font-medium tracking-[0.06em] text-[#4b5563] sm:text-[13px]">
              YOUR iPHONE. YOUR HUSLE.
            </p>

            <h2
              id="featured-cases-heading"
              className="mt-1.5 text-2xl leading-tight font-normal tracking-tight text-[#111] uppercase sm:text-3xl lg:text-[2.25rem]"
            >
              FIND THE{' '}
              <span className="relative mb-1.5 inline-block font-semibold">
                CASE
                <svg
                  className="pointer-events-none absolute -bottom-[24%] left-0 h-[30%] w-full"
                  xmlns="http://www.w3.org/2000/svg"
                  width="216"
                  height="13"
                  viewBox="0 0 216 13"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M0.406646 9.68922C49.5975 4.73865 161.298 -2.39378 214.572 8.68106"
                    vectorEffect="non-scaling-stroke"
                    stroke="#111111"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              </span>{' '}
              THAT FITS BOTH.
            </h2>

            {/* Collection Switcher Pills */}
            <div
              role="tablist"
              aria-label="Featured case collections"
              className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'best-selling'}
                onClick={() => setActiveTab('best-selling')}
                className={`cursor-pointer rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.04em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] sm:px-5 sm:text-xs ${
                  activeTab === 'best-selling'
                    ? 'bg-[#0a0a0a] text-white'
                    : 'bg-[#f1f1f2] text-[#111] hover:bg-[#e5e5e7]'
                }`}
              >
                BEST SELLING PRODUCTS
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'new-arrivals'}
                onClick={() => setActiveTab('new-arrivals')}
                className={`cursor-pointer rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.04em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] sm:px-5 sm:text-xs ${
                  activeTab === 'new-arrivals'
                    ? 'bg-[#0a0a0a] text-white'
                    : 'bg-[#f1f1f2] text-[#111] hover:bg-[#e5e5e7]'
                }`}
              >
                NEW ARRIVALS
              </button>
            </div>
          </div>

          {/* 5-Column Product Grid (2-per-row swipe/grid on mobile) */}
          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5">
            {visibleProducts.map((product) => (
              <CaseCard
                key={`${activeTab}-${product.slug}`}
                product={product}
                selectedColorIndex={
                  product.slug in selectedColors
                    ? selectedColors[product.slug]
                    : null
                }
                onSelectColor={(idx) =>
                  setSelectedColors((prev) => ({
                    ...prev,
                    [product.slug]: idx,
                  }))
                }
                onOpenQuickView={handleOpenQuickView}
              />
            ))}
          </div>
        </div>

        {/* Choose Options / Quick View Sheet */}
        <Sheet
          open={Boolean(quickViewProduct)}
          onOpenChange={(open) => {
            if (!open) setQuickViewProduct(null)
          }}
        >
          <SheetContent
            side="right"
            className="w-full overflow-y-auto bg-white p-5 sm:max-w-md sm:p-6"
          >
            {quickViewProduct && (
              <div className="flex h-full flex-col gap-5">
                <SheetHeader className="pr-8 text-left">
                  <SheetTitle className="text-lg font-semibold uppercase">
                    {quickViewProduct.title}
                  </SheetTitle>
                  <SheetDescription className="flex items-center gap-2 text-sm tabular-nums">
                    {quickViewProduct.compareAtPrice &&
                    quickViewProduct.compareAtPrice > quickViewProduct.price ? (
                      <>
                        <s className="text-neutral-400">
                          {formatCasePrice(quickViewProduct.compareAtPrice)}
                        </s>
                        <span className="font-semibold text-[#e62e50]">
                          {formatCasePrice(quickViewProduct.price)}
                        </span>
                      </>
                    ) : (
                      <span className="font-semibold text-[#111]">
                        {formatCasePrice(quickViewProduct.price)}
                      </span>
                    )}
                  </SheetDescription>
                </SheetHeader>

                {/* Preview Image */}
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#f3f5f8]">
                  <Image
                    src={quickViewImage}
                    alt={quickViewProduct.title}
                    fill
                    sizes="400px"
                    className="object-cover object-center"
                  />
                </div>

                {/* Color Selection inside Quick View */}
                {quickViewProduct.colors.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-[#111] uppercase">
                      Color:{' '}
                      <span className="font-normal text-neutral-600">
                        {quickViewColor?.name}
                      </span>
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {quickViewProduct.colors.map((color, idx) => {
                        const isSelected = modalColorIdx === idx
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => {
                              setModalColorIdx(idx)
                              setSelectedColors((prev) => ({
                                ...prev,
                                [quickViewProduct.slug]: idx,
                              }))
                            }}
                            aria-label={color.name}
                            className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] ${
                              isSelected
                                ? 'ring-2 ring-[#111] ring-offset-2'
                                : 'border border-neutral-300'
                            }`}
                            style={{ background: color.swatchBg }}
                          >
                            {color.isTransparent && (
                              <span className="size-3 rounded-full border border-neutral-400/70 bg-white/60" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* iPhone Model Selection */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#111] uppercase">
                    Select iPhone Model
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {quickViewProduct.models.map((model) => {
                      const active = modalModel === model
                      return (
                        <button
                          key={model}
                          type="button"
                          onClick={() => setModalModel(model)}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] ${
                            active
                              ? 'border-[#111] bg-[#111] text-white'
                              : 'border-neutral-300 bg-white text-[#111] hover:border-[#111]'
                          }`}
                        >
                          {model}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Add to Cart Button */}
                <div className="mt-auto pt-2">
                  <button
                    type="button"
                    onClick={handleModalAddToCart}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111]"
                  >
                    {modalAdded ? (
                      <>
                        <Check className="size-4" aria-hidden="true" />
                        <span>Added to bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="size-4" aria-hidden="true" />
                        <span>
                          Add to bag · {formatCasePrice(quickViewProduct.price)}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </section>
    </MotionConfig>
  )
}
