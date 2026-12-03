import Link from 'next/link'
import { cn } from '@/lib/utils'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('flex shrink-0 flex-col leading-none', className)}>
      <span className="text-base font-semibold tracking-tight text-foreground">Shivamani</span>
      <span className="mt-1 text-[0.6rem] font-medium tracking-[0.32em] text-muted-foreground uppercase">
        Mobiles
      </span>
    </Link>
  )
}
