'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, MotionConfig, type Variants } from 'framer-motion'
import { buttonVariants } from '@/components/ui/button'

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-8 lg:pt-16 lg:pb-20">
      <MotionConfig reducedMotion="user">
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="flex flex-col gap-6">
          <motion.p variants={itemVariants} className="text-sm font-medium tracking-wide text-primary uppercase">
            The new season of smartphones
          </motion.p>
          <motion.h1
            variants={itemVariants}
            id="hero-title"
            className="text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl"
          >
            Find Your Next Favourite.
          </motion.h1>
          <motion.p variants={itemVariants} className="max-w-md text-lg leading-relaxed text-muted-foreground text-pretty">
            Explore the latest smartphones, discover exciting offers and experience technology differently.
          </motion.p>
          <motion.div variants={itemVariants} className="flex flex-wrap gap-3 pt-2">
            <Link href="/smartphones" className={buttonVariants({ size: 'lg', className: 'h-12 rounded-full px-6 text-sm' })}>
              Explore Smartphones
            </Link>
            <Link
              href="/offers"
              className={buttonVariants({ variant: 'outline', size: 'lg', className: 'h-12 rounded-full px-6 text-sm' })}
            >
              Discover Offers
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="show"
          className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-secondary sm:aspect-[16/11]"
        >
          <Image
            src="/images/hero/flagship-lineup.png"
            alt="Three flagship smartphones displayed side by side on a white surface"
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
        </motion.div>
      </MotionConfig>
    </section>
  )
}
