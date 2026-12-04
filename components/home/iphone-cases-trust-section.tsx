'use client'

import Link from 'next/link'
import { motion, MotionConfig } from 'framer-motion'
import { HeartHandshake, Smartphone, Star, UsersRound } from 'lucide-react'

const IPHONE_CASE_MODELS = [
  { label: 'iPhone 17 Pro Max', slug: 'iphone-17-pro-max' },
  { label: 'iPhone 17 Pro', slug: 'iphone-17-pro' },
  { label: 'iPhone 17 Air', slug: 'iphone-17-air' },
  { label: 'iPhone 17', slug: 'iphone-17' },
  { label: 'iPhone 16 Pro Max', slug: 'iphone-16-pro-max' },
  { label: 'iPhone 16 Pro', slug: 'iphone-16-pro' },
  { label: 'iPhone 16 Plus', slug: 'iphone-16-plus' },
  { label: 'iPhone 16', slug: 'iphone-16' },
  { label: 'iPhone 15 Pro Max', slug: 'iphone-15-pro-max' },
  { label: 'iPhone 15 Pro', slug: 'iphone-15-pro' },
  { label: 'iPhone 15 Plus', slug: 'iphone-15-plus' },
  { label: 'iPhone 15', slug: 'iphone-15' },
  { label: 'iPhone 14 Pro Max', slug: 'iphone-14-pro-max' },
  { label: 'iPhone 14', slug: 'iphone-14' },
  { label: 'iPhone 13 Pro Max', slug: 'iphone-13-pro-max' },
  { label: 'iPhone 13', slug: 'iphone-13' },
] as const

const TRUST_STATS = [
  {
    icon: UsersRound,
    title: '600K+',
    subtitle: 'HUSLE Community',
  },
  {
    icon: Smartphone,
    title: '3 STORES',
    subtitle: 'Hyderabad & Vizag',
  },
  {
    icon: Star,
    title: '6,400+',
    subtitle: 'Customer Reviews',
  },
  {
    icon: HeartHandshake,
    title: '60,000+',
    subtitle: 'Happy Customers',
  },
] as const

export function IphoneCasesTrustSection() {
  return (
    <MotionConfig reducedMotion="user">
      {/* 1. Shop iPhone cases by model */}
      <section
        aria-labelledby="iphone-cases-models-title"
        className="w-full bg-white py-7"
      >
        <div className="mx-auto max-w-[1200px] px-4 text-center">
          <h2
            id="iphone-cases-models-title"
            className="mb-[14px] text-[18px] leading-[1.2] font-bold tracking-normal text-[#111] sm:text-[22px]"
          >
            Shop iPhone cases by model
          </h2>

          <div className="flex flex-nowrap justify-start gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
            {IPHONE_CASE_MODELS.map((model) => (
              <Link
                key={model.slug}
                href={`/accessories?model=${model.slug}`}
                className="inline-flex min-h-[38px] shrink-0 items-center rounded-full border-[1.5px] border-[#111] bg-white px-[14px] text-[13px] font-semibold whitespace-nowrap text-[#111] transition-colors hover:bg-[#111] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111] focus-visible:ring-offset-2 sm:min-h-[40px] sm:px-4 sm:text-[14px]"
              >
                {model.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Trusted by Thousands of Apple Users */}
      <section
        aria-labelledby="trusted-apple-users-title"
        className="w-full bg-white pt-8 pb-7 md:pt-10 md:pb-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="pb-5 text-center md:pb-8">
            <h2
              id="trusted-apple-users-title"
              className="text-[0.95rem] leading-tight font-medium tracking-[0.02em] text-[#111] uppercase sm:text-xl lg:text-[1.485rem]"
            >
              Trusted by Thousands of{' '}
              <span className="relative mb-2.5 inline-block font-bold">
                Apple
                <svg
                  className="pointer-events-none absolute -bottom-[22%] left-0 h-[30%] w-full"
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
              Users
            </h2>
          </div>

          <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:gap-6">
            {TRUST_STATS.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="w-[82%] shrink-0 snap-start sm:w-auto"
                >
                  <div className="flex h-full flex-col items-center justify-center rounded-md bg-[#f7f7f8] px-8 py-6 text-center md:px-7 md:py-7">
                    <div className="mb-2 flex items-center justify-center pt-1 text-[#313235]">
                      <Icon className="size-5 lg:size-7" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="pt-2">
                      <p className="text-[0.95rem] leading-tight font-semibold text-[#111] md:text-[1.11375rem]">
                        {stat.title}
                      </p>
                      <p className="mt-1 text-sm text-[#4b5563]">
                        {stat.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
