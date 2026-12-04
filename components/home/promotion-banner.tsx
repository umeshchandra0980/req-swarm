'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, MotionConfig, useScroll, useTransform } from 'framer-motion'

const COUNTDOWN_DURATION_MS = 2_592_000_000 // 30 days
// 2026-08-01 00:45 UTC-06:00
const BASE_END_TIME_MS = Date.UTC(2026, 7, 1, 6, 45, 0)

interface CountdownState {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getRemainingTime(nowMs: number): CountdownState {
  let diff = BASE_END_TIME_MS - nowMs
  if (diff <= 0) {
    const elapsed = (nowMs - BASE_END_TIME_MS) % COUNTDOWN_DURATION_MS
    diff = COUNTDOWN_DURATION_MS - elapsed
  }

  const totalSeconds = Math.max(0, Math.floor(diff / 1000))
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3_600)
  const minutes = Math.floor((totalSeconds % 3_600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds }
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

export function PromotionBanner() {
  const sectionRef = useRef<HTMLElement>(null)
  const [countdown, setCountdown] = useState<CountdownState | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-28, 28])

  useEffect(() => {
    setCountdown(getRemainingTime(Date.now()))
    const timer = window.setInterval(() => {
      setCountdown(getRemainingTime(Date.now()))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  const timerUnits = [
    { label: 'Days', value: countdown ? padTwo(countdown.days) : '--' },
    { label: 'Hours', value: countdown ? padTwo(countdown.hours) : '--' },
    { label: 'Minutes', value: countdown ? padTwo(countdown.minutes) : '--' },
    { label: 'Seconds', value: countdown ? padTwo(countdown.seconds) : '--' },
  ]

  return (
    <section
      ref={sectionRef}
      aria-labelledby="promo-banner-heading"
      className="relative w-full overflow-hidden bg-[#eceef1]"
    >
      <MotionConfig reducedMotion="user">
        <div className="relative flex min-h-[500px] w-full items-center justify-center aspect-[1792/2400] md:min-h-[440px] md:aspect-auto lg:aspect-[1600/651]">
          {/* Parallax Background Image */}
          <motion.div
            style={{ y: parallaxY }}
            className="pointer-events-none absolute -inset-y-8 inset-x-0 z-0"
            aria-hidden="true"
          >
            <Image
              src="/images/hero/promo-cases-mobile.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center md:hidden"
            />
            <Image
              src="/images/hero/promo-cases-desktop.jpg"
              alt=""
              fill
              sizes="100vw"
              className="hidden object-cover object-center md:block"
            />
          </motion.div>

          {/* Full-banner clickable overlay */}
          <Link
            href="/offers"
            aria-label="Shop limited time offers"
            tabIndex={-1}
            className="absolute inset-0 z-10"
          />

          {/* Centered Content */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 mx-auto flex w-11/12 max-w-3xl flex-col items-center px-4 py-10 text-center text-black md:w-3/5 md:py-12"
          >
            <p className="text-sm font-medium tracking-wide uppercase md:text-[1.1rem]">
              LIMITED TIME OFFER
            </p>

            <h2
              id="promo-banner-heading"
              className="mt-1.5 text-[1.85rem] leading-tight font-semibold tracking-tight sm:text-4xl md:text-[3.465rem]"
            >
              Protection worth{' '}
              <span className="relative inline-block pb-2">
                grabbing
                <svg
                  className="pointer-events-none absolute -bottom-[6%] left-0 h-[28%] w-full"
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
                    stroke="#91b474"
                    strokeWidth={4}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                  />
                </svg>
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-[0.99rem] leading-tight text-black/85 md:mt-4 md:text-[1.1rem]">
              Refresh your setup while our best cases and combos are on offer.
            </p>

            {/* Countdown Timer */}
            <div
              role="timer"
              aria-live="off"
              aria-label="Offer ends in"
              className="mt-5 mb-3 flex items-center justify-center gap-2 md:mt-6 md:mb-5 md:gap-3"
            >
              {timerUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="flex min-h-[60px] w-[72px] flex-col items-center justify-center rounded border border-[#565555]/30 bg-white/70 px-2 py-2 backdrop-blur-xs sm:w-[86px] md:min-h-[80px] md:w-[112px]"
                >
                  <span className="text-[1.43rem] leading-none font-semibold tabular-nums text-black md:text-[2.09rem]">
                    {unit.value}
                  </span>
                  <span className="mt-1 text-xs font-medium text-[#565555] md:text-sm">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="mt-3 md:mt-6">
              <Link
                href="/offers"
                className="inline-flex items-center justify-center rounded-full bg-black px-7 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:px-9 md:py-3"
              >
                Shop Offers
              </Link>
            </div>
          </motion.div>
        </div>
      </MotionConfig>
    </section>
  )
}
