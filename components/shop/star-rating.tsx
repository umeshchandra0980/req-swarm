import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  reviewCount?: number
  className?: string
}

export function StarRating({ rating, reviewCount, className }: StarRatingProps) {
  const rounded = Math.round(rating)

  return (
    <div className={cn('flex items-center gap-2 text-xs text-muted-foreground', className)}>
      <span className="flex items-center gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            aria-hidden="true"
            className={cn('size-3.5', index < rounded ? 'fill-foreground text-foreground' : 'text-border')}
          />
        ))}
      </span>
      <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
      {reviewCount !== undefined && <span>({reviewCount.toLocaleString('en-IN')})</span>}
    </div>
  )
}
