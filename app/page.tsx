import { AccessoriesShowcase } from '@/components/home/accessories-showcase'
import { BrandStrip } from '@/components/home/brand-strip'
import { HeroSection } from '@/components/home/hero-section'
import { LatestLaunches } from '@/components/home/latest-launches'
import { NewsletterSection } from '@/components/home/newsletter-section'
import { ProductShowcase } from '@/components/home/product-showcase'
import { PromoBanners } from '@/components/home/promo-banners'
import { ReviewsSection } from '@/components/home/reviews-section'
import { WhyShop } from '@/components/home/why-shop'
import { getBestSellers, getTrendingProducts } from '@/lib/catalog'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BrandStrip />
      <ProductShowcase
        id="trending-title"
        title="Trending smartphones"
        description="The phones people are talking about this week."
        products={getTrendingProducts(4)}
        actionHref="/smartphones"
      />
      <LatestLaunches />
      <ProductShowcase
        id="best-sellers-title"
        title="Best-selling smartphones"
        description="Our most loved picks, chosen by how often they leave the store with a new owner."
        products={getBestSellers(4)}
        actionHref="/smartphones?sort=featured"
      />
      <PromoBanners />
      <AccessoriesShowcase />
      <WhyShop />
      <ReviewsSection />
      <NewsletterSection />
    </>
  )
}
