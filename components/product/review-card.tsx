import { StarRating } from '@/components/shop/star-rating'
import { formatLaunchDate } from '@/lib/format'
import type { Review } from '@/types/shop'

export function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border p-6">
      <StarRating rating={review.rating} />
      <div className="flex flex-col gap-2">
        <h3 className="text-base font-semibold">{review.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{review.body}</p>
      </div>
      <footer className="mt-auto text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{review.name}</span> · {review.city} ·{' '}
        {formatLaunchDate(review.date)}
      </footer>
    </article>
  )
}
