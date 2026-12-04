'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { motion, MotionConfig } from 'framer-motion'
import { ArrowUpRight, Check, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react'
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

const PROTECTION_CASE_SLUGS = [
  'ihusle-anti-yellow-case-verion-2',
  'ihusle-monster-case',
  'og-version-3-anti-yellow-case-with-stand',
] as const

function formatRupees(amount: number) {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

interface ProtectionCardProps {
  product: CaseProduct
  selectedColorIndex: number | null
  onSelectColor: (idx: number) => void
  onClaimOffer: (product: CaseProduct) => void
}

function ProtectionCaseCard({
  product,
  selectedColorIndex,
  onSelectColor,
  onClaimOffer,
}: ProtectionCardProps) {
  const [hovered, setHovered] = useState(false)
  const activeColor =
    selectedColorIndex !== null ? product.colors[selectedColorIndex] : null
  const displayImage = activeColor
    ? activeColor.image
    : hovered
      ? product.hoverImage
      : product.image

  const hasSale = Boolean(
    product.compareAtPrice && product.compareAtPrice > product.price,
  )

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex h-full flex-col justify-between rounded-2xl border border-neutral-200/85 bg-[#fafafa] p-3.5 transition-all duration-300 hover:border-neutral-900/20 hover:bg-white hover:shadow-[0_18px_40px_-20px_rgba(15,23,42,0.14)]"
    >
      <div>
        {/* Media Frame */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
          <Image
            src={displayImage}
            alt={
              activeColor
                ? `${product.title} - ${activeColor.name}`
                : product.title
            }
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Top Status Row */}
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-2">
            {hasSale ? (
              <span className="rounded-full bg-[#e62e50] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
                SALE
              </span>
            ) : (
              <span />
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 shadow-xs backdrop-blur-sm">
              <ShieldCheck className="size-3" aria-hidden="true" />
              Free Guard
            </span>
          </div>
        </div>

        {/* Title & Pricing */}
        <div className="mt-3.5 text-center">
          <h3 className="min-h-[2.4rem] text-[12px] leading-snug font-semibold tracking-[0.015em] text-[#111] uppercase sm:text-[13px]">
            {product.title}
          </h3>

          <div className="mt-1 flex items-center justify-center gap-1.5 text-[13px] tabular-nums">
            {hasSale && product.compareAtPrice ? (
              <>
                <s className="text-neutral-400">
                  {formatRupees(product.compareAtPrice)}
                </s>
                <span className="font-semibold text-[#e62e50]">
                  {formatRupees(product.price)}
                </span>
              </>
            ) : (
              <span className="font-semibold text-[#111]">
                {formatRupees(product.price)}
              </span>
            )}
          </div>
        </div>

        {/* Color Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-3 flex flex-col items-center border-t border-neutral-200/75 pt-2.5">
            <span className="text-[11px] font-medium text-neutral-500">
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
                  onClick={() => onClaimOffer(product)}
                  aria-label={`See ${product.extraColorCount} more colors for ${product.title}`}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-[10px] font-semibold text-[#111] transition-colors hover:border-[#111]"
                >
                  +{product.extraColorCount}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <button
        type="button"
        onClick={() => onClaimOffer(product)}
        className="mt-4 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#111] bg-white px-4 text-xs font-semibold text-[#111] transition-colors hover:bg-[#111] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111]"
      >
        <span>Claim with Free Guard</span>
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </button>
    </article>
  )
}

export function FreeProtectionSection() {
  const { addItem, openCart } = useCart()
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({})
  const [drawerProduct, setDrawerProduct] = useState<CaseProduct | null>(null)
  const [modalModel, setModalModel] = useState('iPhone 17 Pro Max')
  const [modalColorIdx, setModalColorIdx] = useState(0)
  const [addedFeedback, setAddedFeedback] = useState(false)

  const offerProducts = useMemo(
    () =>
      PROTECTION_CASE_SLUGS.map((slug) =>
        featuredCases.find((c) => c.slug === slug),
      ).filter((item): item is CaseProduct => Boolean(item)),
    [],
  )

  const openClaimDrawer = (product: CaseProduct) => {
    setDrawerProduct(product)
    setModalModel(product.models[0] ?? 'iPhone 17 Pro Max')
    setModalColorIdx(selectedColors[product.slug] ?? 0)
    setAddedFeedback(false)
  }

  const handleConfirmBundle = () => {
    if (!drawerProduct) return
    const chosenColor =
      drawerProduct.colors[modalColorIdx]?.name ?? 'Clear / Standard'
    addItem({
      slug: drawerProduct.slug,
      variantId: `${modalModel} + Free Screen Guard`,
      colorName: chosenColor,
      quantity: 1,
    })
    setAddedFeedback(true)
    window.setTimeout(() => setAddedFeedback(false), 1500)
    toast.success(`${drawerProduct.title} + Free Screen Protector added`, {
      action: { label: 'View cart', onClick: openCart },
    })
  }

  const drawerColor =
    drawerProduct?.colors[modalColorIdx] ?? drawerProduct?.colors[0]
  const drawerImg =
    drawerColor?.image ?? drawerProduct?.image ?? '/images/cases/v3.webp'

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="free-protection-heading"
        className="w-full border-t border-neutral-100 bg-white py-10 md:py-14"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {/* Header Block using exact requested words */}
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-[11px] font-medium tracking-[0.14em] text-[#4b5563] uppercase sm:text-xs">
              LIMITED-TIME OFFER
            </p>

            <h2
              id="free-protection-heading"
              className="mt-1.5 text-2xl leading-tight font-medium tracking-tight text-[#111] uppercase sm:text-3xl lg:text-[2.3rem]"
            >
              YOUR CASE. YOUR{' '}
              <span className="relative mb-1.5 inline-block font-semibold">
                FREE PROTECTION.
                <svg
                  className="pointer-events-none absolute -bottom-[22%] left-0 h-[28%] w-full"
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
              </span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#4b5563] text-pretty sm:text-[15px]">
              Shop the <strong className="font-semibold text-[#111]">OG Version 3</strong> and{' '}
              <strong className="font-semibold text-[#111]">Monster Case</strong>, available across selected iPhone models and variants. Choose your preferred case and get a{' '}
              <strong className="font-semibold text-[#111]">FREE screen protector</strong> with the selected offer.
            </p>
          </div>

          {/* 4-Column Asymmetric Grid: 3 Offer Case Cards + 1 Free Screen Guard Promo Card */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offerProducts.map((product) => (
              <ProtectionCaseCard
                key={product.slug}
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
                onClaimOffer={openClaimDrawer}
              />
            ))}

            {/* 4th Column: Custom Obsidian Screen Guard Promo Card */}
            <div className="group relative flex min-h-[390px] flex-col justify-between overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,#172554_0%,#060b16_62%,#03050a_100%)] p-6 text-white">
              {/* Subtle Blue Studio Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-blue-500/25 blur-3xl"
              />

              {/* Promo Copy */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <p className="text-lg font-semibold tracking-wide text-white/95 uppercase sm:text-xl">
                  SCREEN GUARD?
                </p>
                <p className="mt-0.5 text-3xl font-bold tracking-tight text-white uppercase sm:text-[2.1rem]">
                  IT&apos;S ON US.
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1 text-[11px] font-semibold tracking-wider text-white uppercase shadow-[0_8px_20px_-4px_rgba(37,99,235,0.65)]">
                  <Sparkles className="size-3" aria-hidden="true" />
                  ABSOLUTELY FREE
                </span>
              </div>

              {/* Layered Glass + Device Showcase */}
              <div className="relative z-10 my-4 flex flex-1 items-center justify-center">
                <div className="relative h-48 w-44">
                  <Image
                    src="/images/products/iphone-17-pro.png"
                    alt="Smartphone protected with tempered glass screen guard"
                    fill
                    sizes="200px"
                    className="object-contain transition-transform duration-500 group-hover:translate-y-1"
                  />
                  {/* Floating Tempered Glass Overlay Layer */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-7 top-1 bottom-8 -rotate-6 rounded-[24px] border border-sky-300/60 bg-gradient-to-br from-sky-200/30 via-white/10 to-blue-500/20 shadow-[0_0_24px_rgba(56,189,248,0.28)] backdrop-blur-[1px] transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-3"
                  >
                    <div className="mx-auto mt-2.5 h-1.5 w-8 rounded-full bg-sky-200/50" />
                  </div>
                </div>
              </div>

              {/* Bottom CTA */}
              <button
                type="button"
                onClick={() => {
                  const defaultOffer = offerProducts[2] ?? offerProducts[0]
                  if (defaultOffer) openClaimDrawer(defaultOffer)
                }}
                className="relative z-10 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-neutral-950 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ShieldCheck className="size-4 text-blue-600" aria-hidden="true" />
                <span>Claim Offer Bundle</span>
              </button>
            </div>
          </div>
        </div>

        {/* Claim Offer Bundle Sheet */}
        <Sheet
          open={Boolean(drawerProduct)}
          onOpenChange={(open) => {
            if (!open) setDrawerProduct(null)
          }}
        >
          <SheetContent
            side="right"
            className="w-full overflow-y-auto bg-white p-5 sm:max-w-md sm:p-6"
          >
            {drawerProduct && (
              <div className="flex h-full flex-col gap-5">
                <SheetHeader className="pr-8 text-left">
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    Includes FREE Screen Protector
                  </span>
                  <SheetTitle className="mt-1 text-lg font-semibold uppercase">
                    {drawerProduct.title}
                  </SheetTitle>
                  <SheetDescription className="flex items-center gap-2 text-sm tabular-nums">
                    {drawerProduct.compareAtPrice &&
                    drawerProduct.compareAtPrice > drawerProduct.price ? (
                      <>
                        <s className="text-neutral-400">
                          {formatRupees(drawerProduct.compareAtPrice)}
                        </s>
                        <span className="font-semibold text-[#e62e50]">
                          {formatRupees(drawerProduct.price)}
                        </span>
                      </>
                    ) : (
                      <span className="font-semibold text-[#111]">
                        {formatRupees(drawerProduct.price)}
                      </span>
                    )}
                  </SheetDescription>
                </SheetHeader>

                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#f3f5f8]">
                  <Image
                    src={drawerImg}
                    alt={drawerProduct.title}
                    fill
                    sizes="400px"
                    className="object-cover object-center"
                  />
                </div>

                {drawerProduct.colors.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-[#111] uppercase">
                      Color:{' '}
                      <span className="font-normal text-neutral-600">
                        {drawerColor?.name}
                      </span>
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {drawerProduct.colors.map((color, idx) => {
                        const isSelected = modalColorIdx === idx
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => {
                              setModalColorIdx(idx)
                              setSelectedColors((prev) => ({
                                ...prev,
                                [drawerProduct.slug]: idx,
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

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#111] uppercase">
                    Select iPhone Model
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {drawerProduct.models.map((model) => {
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

                <div className="mt-auto pt-2">
                  <button
                    type="button"
                    onClick={handleConfirmBundle}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111]"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="size-4" aria-hidden="true" />
                        <span>Bundle Added</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="size-4" aria-hidden="true" />
                        <span>
                          Add Case + Free Guard ·{' '}
                          {formatRupees(drawerProduct.price)}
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
