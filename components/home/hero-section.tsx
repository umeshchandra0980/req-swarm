'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Move3d,
  Pause,
  Play,
  Plus,
  Star,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  SHOWCASE_BRANDS,
  SPEC_ITEMS,
  type ShowcaseBrandSlug,
} from '@/components/home/hero-data'
import { HeroConfigurator } from '@/components/home/hero-hud'
import { useCart } from '@/hooks/use-cart'
import {
  getAccessory,
  getProduct,
  getStartingVariant,
  STANDARD_VARIANT_ID,
} from '@/lib/catalog'
import { formatPrice, formatStorage } from '@/lib/format'
import type { Product } from '@/types/shop'

type StageMode = 'studio' | 'specs' | 'emi'

const EMI_TENURES = [3, 6, 12, 18] as const

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion()
  const { addItem, openCart } = useCart()

  const [activeBrand, setActiveBrand] = useState<ShowcaseBrandSlug>('apple')
  const [selectedModelSlug, setSelectedModelSlug] = useState<string>('iphone-17-pro')
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0)
  const [selectedColorIndex, setSelectedColorIndex] = useState(0)
  const [stageMode, setStageMode] = useState<StageMode>('studio')
  const [emiTenure, setEmiTenure] = useState<(typeof EMI_TENURES)[number]>(12)
  const [includeExchange, setIncludeExchange] = useState(false)
  const [isAutoTour, setIsAutoTour] = useState(true)
  const [isDraggingPhone, setIsDraggingPhone] = useState(false)
  const [bundleAdded, setBundleAdded] = useState(false)

  const currentBrand = useMemo(
    () => SHOWCASE_BRANDS.find((b) => b.slug === activeBrand) ?? SHOWCASE_BRANDS[0],
    [activeBrand],
  )

  const brandModels = useMemo(
    () =>
      currentBrand.modelSlugs
        .map((slug) => getProduct(slug))
        .filter((p): p is Product => Boolean(p)),
    [currentBrand],
  )

  const activeProduct = useMemo(
    () => getProduct(selectedModelSlug) ?? brandModels[0],
    [selectedModelSlug, brandModels],
  )

  const pairedAccessory = useMemo(
    () => getAccessory(currentBrand.pairedAccessorySlug),
    [currentBrand.pairedAccessorySlug],
  )

  const activeVariant =
    activeProduct?.variants[selectedVariantIndex] ?? activeProduct?.variants[0]

  const activeColor =
    activeProduct?.colors[selectedColorIndex] ??
    activeProduct?.colors[0] ?? { name: 'Titanium', hex: '#2563eb' }

  const selectBrand = useCallback((slug: ShowcaseBrandSlug, pauseTour = true) => {
    const config = SHOWCASE_BRANDS.find((b) => b.slug === slug) ?? SHOWCASE_BRANDS[0]
    setActiveBrand(slug)
    setSelectedModelSlug(config.modelSlugs[0])
    setSelectedVariantIndex(0)
    setSelectedColorIndex(0)
    if (pauseTour) setIsAutoTour(false)
  }, [])

  const selectModel = useCallback((slug: string) => {
    setIsAutoTour(false)
    setSelectedModelSlug(slug)
    setSelectedVariantIndex(0)
    setSelectedColorIndex(0)
  }, [])

  // Gentle auto-tour across flagship brands; stops on any user interaction
  useEffect(() => {
    if (!isAutoTour || prefersReducedMotion) return
    const timer = window.setInterval(() => {
      setActiveBrand((prev) => {
        const idx = SHOWCASE_BRANDS.findIndex((b) => b.slug === prev)
        const nextConfig = SHOWCASE_BRANDS[(idx + 1) % SHOWCASE_BRANDS.length]
        setSelectedModelSlug(nextConfig.modelSlugs[0])
        setSelectedVariantIndex(0)
        setSelectedColorIndex(0)
        return nextConfig.slug
      })
    }, 7500)
    return () => window.clearInterval(timer)
  }, [isAutoTour, prefersReducedMotion])

  // Subtle plinth parallax + direct phone drag-to-tilt
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24 })
  const hoverRotateY = useTransform(smoothX, [-1, 1], [-5, 5])
  const hoverRotateX = useTransform(smoothY, [-1, 1], [4, -4])

  const dragTiltX = useMotionValue(0)
  const dragTiltY = useMotionValue(0)
  const smoothDragX = useSpring(dragTiltX, { stiffness: 180, damping: 22 })
  const smoothDragY = useSpring(dragTiltY, { stiffness: 180, damping: 22 })
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null)

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || event.pointerType === 'touch' || stageMode !== 'studio') return
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    pointerX.set(Math.max(-1, Math.min(1, nx)))
    pointerY.set(Math.max(-1, Math.min(1, ny)))
  }

  const handleStagePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  const handlePhonePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || stageMode !== 'studio') return
    setIsAutoTour(false)
    setIsDraggingPhone(true)
    dragOriginRef.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePhonePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingPhone || !dragOriginRef.current) return
    const dx = event.clientX - dragOriginRef.current.x
    const dy = event.clientY - dragOriginRef.current.y
    dragTiltY.set(Math.max(-26, Math.min(26, dx * 0.25)))
    dragTiltX.set(Math.max(-18, Math.min(18, -dy * 0.2)))
  }

  const handlePhonePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingPhone) return
    setIsDraggingPhone(false)
    dragOriginRef.current = null
    dragTiltX.set(0)
    dragTiltY.set(0)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleBrandKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectBrand(SHOWCASE_BRANDS[(index + 1) % SHOWCASE_BRANDS.length].slug)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectBrand(
        SHOWCASE_BRANDS[(index - 1 + SHOWCASE_BRANDS.length) % SHOWCASE_BRANDS.length].slug,
      )
    }
  }

  const handleAddPairedAccessory = () => {
    if (!pairedAccessory) return
    setIsAutoTour(false)
    addItem({
      slug: pairedAccessory.slug,
      variantId: STANDARD_VARIANT_ID,
      colorName: pairedAccessory.category,
      quantity: 1,
    })
    setBundleAdded(true)
    window.setTimeout(() => setBundleAdded(false), 1500)
    toast.success(`${pairedAccessory.name} added to cart`, {
      action: { label: 'View cart', onClick: openCart },
    })
  }

  const exchangeBonus = activeVariant
    ? Math.round((activeVariant.price * 0.08) / 500) * 500
    : 0
  const netPrice = activeVariant
    ? Math.max(0, activeVariant.price - (includeExchange ? exchangeBonus : 0))
    : 0
  const monthlyEmi = Math.round(netPrice / emiTenure)

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="hero-title"
        className="w-full border-b border-border bg-white"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-x-10 gap-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-x-14 lg:px-8 lg:py-12">
          {/* 1. EDITORIAL HEADLINE */}
          <div className="order-1 flex flex-col gap-4 lg:col-start-1 lg:row-start-1 lg:self-end">
            <h1
              id="hero-title"
              className="text-[2.45rem] leading-[1.03] font-semibold tracking-[-0.035em] text-neutral-950 text-balance sm:text-5xl lg:text-[3.5rem] xl:text-[3.85rem]"
            >
              The new flagships,{' '}
              <span className="font-normal text-neutral-500">configured for you.</span>
            </h1>

            <p className="max-w-md text-base leading-relaxed text-neutral-600 text-pretty sm:text-[1.0625rem]">
              Compare current models side by side, switch storage and finishes, estimate No-Cost EMI, and add directly to your bag.
            </p>
          </div>

          {/* 2. MONUMENTAL SCULPTED STUDIO PLINTH */}
          <div className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div
              onPointerMove={handleStagePointerMove}
              onPointerLeave={handleStagePointerLeave}
              className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#f4f5f7] p-4 sm:p-6"
            >
              {/* Finish-reactive soft radial studio lighting */}
              <motion.div
                aria-hidden="true"
                animate={{ backgroundColor: activeColor.hex }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] blur-3xl sm:h-88 sm:w-88"
              />

              {/* Plinth Header: Active Model + View Mode Switcher */}
              {activeProduct && (
                <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/product/${activeProduct.slug}`}
                        className="group inline-flex items-center gap-1 text-lg font-semibold tracking-tight text-neutral-950 transition-colors hover:text-blue-600 sm:text-xl"
                      >
                        <span className="truncate">{activeProduct.name}</span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                          aria-hidden="true"
                        />
                      </Link>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-neutral-700">
                        <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {activeProduct.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-600 sm:text-sm">
                      {activeProduct.tagline}
                    </p>
                  </div>

                  {/* Interactive Stage Mode Switcher */}
                  <div
                    role="tablist"
                    aria-label="Inspect flagship view"
                    className="inline-flex items-center rounded-full bg-white p-1"
                  >
                    {(
                      [
                        { id: 'studio', label: 'Studio' },
                        { id: 'specs', label: 'Specs' },
                        { id: 'emi', label: 'EMI' },
                      ] as const
                    ).map((tab) => {
                      const isActive = stageMode === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => {
                            setIsAutoTour(false)
                            setStageMode(tab.id)
                          }}
                          className={`relative cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            isActive
                              ? 'text-white'
                              : 'text-neutral-600 hover:text-neutral-950'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="hero-stage-mode"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-neutral-950"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Plinth Center Viewport (Changes cleanly per StageMode) */}
              <div className="relative z-10 my-4 flex min-h-[290px] items-center justify-center sm:min-h-[330px]">
                <AnimatePresence mode="wait">
                  {stageMode === 'studio' && activeProduct && (
                    <motion.div
                      key={`studio-${activeProduct.slug}`}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="flex w-full flex-col items-center justify-center perspective-[1200px]"
                    >
                      <motion.div
                        onPointerDown={handlePhonePointerDown}
                        onPointerMove={handlePhonePointerMove}
                        onPointerUp={handlePhonePointerUp}
                        onPointerCancel={handlePhonePointerUp}
                        style={
                          prefersReducedMotion
                            ? undefined
                            : {
                                rotateX: isDraggingPhone ? smoothDragX : hoverRotateX,
                                rotateY: isDraggingPhone ? smoothDragY : hoverRotateY,
                                transformStyle: 'preserve-3d',
                              }
                        }
                        className={`relative h-[250px] w-[240px] select-none sm:h-[295px] sm:w-[290px] ${
                          isDraggingPhone ? 'cursor-grabbing' : 'cursor-grab'
                        }`}
                      >
                        <Image
                          src={activeProduct.image}
                          alt={`${activeProduct.name} in ${activeColor.name}`}
                          fill
                          priority
                          draggable={false}
                          sizes="(min-width: 1024px) 360px, 280px"
                          className="pointer-events-none object-contain drop-shadow-[0_24px_34px_rgba(15,23,42,0.16)] mix-blend-multiply"
                        />

                        {/* Specular finish sweep when switching color or model */}
                        <motion.div
                          key={`${activeProduct.slug}-${activeColor.name}`}
                          aria-hidden="true"
                          initial={{ x: '-110%', opacity: 0 }}
                          animate={{ x: '130%', opacity: [0, 0.55, 0] }}
                          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                          className="pointer-events-none absolute inset-y-6 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                        />
                      </motion.div>

                      <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-neutral-500">
                        <Move3d className="size-3.5 text-blue-600" aria-hidden="true" />
                        <span>{isDraggingPhone ? 'Tilting in 3D' : 'Drag device to tilt'}</span>
                      </span>
                    </motion.div>
                  )}

                  {stageMode === 'specs' && activeProduct && (
                    <motion.div
                      key={`specs-${activeProduct.slug}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="grid w-full grid-cols-1 items-center gap-4 sm:grid-cols-[0.75fr_1.25fr]"
                    >
                      <div className="relative mx-auto h-44 w-36 sm:h-56 sm:w-44">
                        <Image
                          src={activeProduct.image}
                          alt={activeProduct.name}
                          fill
                          sizes="200px"
                          className="object-contain mix-blend-multiply drop-shadow-[0_18px_24px_rgba(15,23,42,0.12)]"
                        />
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {SPEC_ITEMS.map((spec) => {
                          const Icon = spec.icon
                          return (
                            <div
                              key={spec.id}
                              className="flex items-start gap-3 rounded-2xl bg-white px-3.5 py-2.5"
                            >
                              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Icon className="size-3.5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-[11px] font-medium text-neutral-500">
                                  {spec.label}
                                </p>
                                <p className="text-xs leading-snug font-medium text-neutral-950 sm:text-sm">
                                  {activeProduct.specs[spec.id]}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                        <div className="flex items-center justify-between px-1 pt-0.5 text-xs text-neutral-500">
                          <span>{activeProduct.specs.software}</span>
                          <span>{activeProduct.specs.weight}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {stageMode === 'emi' && activeProduct && activeVariant && (
                    <motion.div
                      key={`emi-${activeProduct.slug}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="flex w-full flex-col gap-4 rounded-2xl bg-white p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-neutral-500">
                            No-Cost EMI estimate
                          </p>
                          <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
                            {formatPrice(monthlyEmi)}
                            <span className="text-sm font-normal text-neutral-500">
                              {' '}
                              / month
                            </span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-neutral-500">Effective price</p>
                          <p className="text-base font-semibold tabular-nums text-neutral-950">
                            {formatPrice(netPrice)}
                          </p>
                        </div>
                      </div>

                      {/* Tenure selector */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-medium text-neutral-600">
                          Select tenure
                        </span>
                        <div className="grid grid-cols-4 gap-2">
                          {EMI_TENURES.map((months) => {
                            const selected = emiTenure === months
                            return (
                              <button
                                key={months}
                                type="button"
                                onClick={() => {
                                  setIsAutoTour(false)
                                  setEmiTenure(months)
                                }}
                                className={`h-10 cursor-pointer rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                  selected
                                    ? 'bg-neutral-950 text-white'
                                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                                }`}
                              >
                                {months} months
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Trade-in exchange toggle */}
                      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#f4f5f7] px-3.5 py-3">
                        <div>
                          <p className="text-xs font-semibold text-neutral-900">
                            Apply estimated trade-in bonus
                          </p>
                          <p className="text-xs text-neutral-500">
                            Save up to {formatPrice(exchangeBonus)} on an eligible smartphone
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={includeExchange}
                          onClick={() => {
                            setIsAutoTour(false)
                            setIncludeExchange((prev) => !prev)
                          }}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            includeExchange ? 'bg-blue-600' : 'bg-neutral-300'
                          }`}
                        >
                          <span
                            className={`inline-block size-4 transform rounded-full bg-white transition-transform ${
                              includeExchange ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Docked Bottom Configurator */}
              {activeProduct && activeVariant && (
                <div className="relative z-10">
                  <HeroConfigurator
                    product={activeProduct}
                    selectedVariant={activeVariant}
                    selectedVariantIndex={selectedVariantIndex}
                    onSelectVariant={setSelectedVariantIndex}
                    selectedColor={activeColor}
                    selectedColorIndex={selectedColorIndex}
                    onSelectColor={setSelectedColorIndex}
                    onInteract={() => setIsAutoTour(false)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 3. INTERACTIVE LINEUP SWITCHER, CTAs & PAIRED ACCESSORY */}
          <div className="order-3 flex flex-col gap-6 lg:col-start-1 lg:row-start-2 lg:self-start">
            {/* Brand Tabs + Auto-Tour Toggle */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3 border-b border-neutral-200">
                <div
                  role="tablist"
                  aria-label="Select smartphone brand"
                  className="flex min-w-0 flex-1 items-center gap-5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-7 [&::-webkit-scrollbar]:hidden"
                >
                  {SHOWCASE_BRANDS.map((brand, index) => {
                    const isActive = brand.slug === activeBrand
                    return (
                      <button
                        key={brand.slug}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectBrand(brand.slug)}
                        onKeyDown={(e) => handleBrandKeyDown(e, index)}
                        className={`relative shrink-0 cursor-pointer pb-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isActive
                            ? 'text-neutral-950'
                            : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                      >
                        {brand.name}
                        {isActive && (
                          <motion.span
                            layoutId="hero-brand-underline"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute right-0 bottom-0 left-0 h-0.5 bg-neutral-950"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setIsAutoTour((prev) => !prev)}
                  aria-pressed={isAutoTour}
                  aria-label={isAutoTour ? 'Pause brand rotation' : 'Play brand rotation'}
                  className="mb-2 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {isAutoTour ? (
                    <>
                      <Pause className="size-3" aria-hidden="true" />
                      <span>Auto</span>
                    </>
                  ) : (
                    <>
                      <Play className="size-3" aria-hidden="true" />
                      <span>Tour</span>
                    </>
                  )}
                </button>
              </div>

              {/* Two Interactive Models for the Selected Brand */}
              <div
                role="radiogroup"
                aria-label={`${currentBrand.name} models`}
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
              >
                {brandModels.map((model) => {
                  const isCurrent = activeProduct?.slug === model.slug
                  const startVariant = getStartingVariant(model)
                  return (
                    <button
                      key={model.slug}
                      type="button"
                      role="radio"
                      aria-checked={isCurrent}
                      onClick={() => selectModel(model.slug)}
                      className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isCurrent
                          ? 'border-neutral-950 bg-neutral-50'
                          : 'border-neutral-200 bg-white hover:border-neutral-400'
                      }`}
                    >
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[#f4f5f7]">
                        <Image
                          src={model.image}
                          alt={model.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1 mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-neutral-950">
                          {model.name}
                        </p>
                        <p className="text-xs text-neutral-500 tabular-nums">
                          From {formatPrice(startVariant.price)}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/smartphones"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>Shop smartphones</span>
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/offers"
                className="inline-flex h-11 items-center justify-center rounded-full border border-neutral-300 bg-white px-6 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                View launch offers
              </Link>
            </div>

            {/* Paired Accessory Quick-Add Strip */}
            {pairedAccessory && (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f4f5f7] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-white">
                    <Image
                      src={pairedAccessory.image}
                      alt={pairedAccessory.name}
                      fill
                      sizes="48px"
                      className="object-contain p-1 mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-neutral-950">
                      Pair with {pairedAccessory.name}
                    </p>
                    <p className="text-xs text-neutral-500 tabular-nums">
                      {formatPrice(pairedAccessory.price)} · {pairedAccessory.category}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddPairedAccessory}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-3 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {bundleAdded ? (
                    <>
                      <Check className="size-3.5" aria-hidden="true" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" aria-hidden="true" />
                      <span>Add</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
