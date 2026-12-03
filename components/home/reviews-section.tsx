import { ReviewCard } from '@/components/product/review-card'
import { SectionHeading } from '@/components/home/section-heading'
import { reviews } from '@/data/reviews'

export function ReviewsSection() {
  const featuredReviews = reviews.slice(0, 3)

  return (
    <section aria-labelledby="reviews-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        id="reviews-title"
        title="What customers say"
        description="Honest notes from people who bought from our stores and online."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {featuredReviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  )
}
