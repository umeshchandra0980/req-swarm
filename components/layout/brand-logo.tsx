import Link from 'next/link'
import { cn } from '@/lib/utils'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        'group flex shrink-0 items-center gap-2.5 leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded-md',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="size-6 shrink-0 text-neutral-950 transition-transform duration-300 group-hover:scale-105"
      >
        <rect x="2" y="2" width="8" height="11" rx="1.5" fill="currentColor" />
        <rect x="14" y="2" width="8" height="7" rx="1.5" fill="#2563eb" />
        <rect x="2" y="15" width="8" height="7" rx="1.5" fill="currentColor" fillOpacity="0.28" />
        <rect x="14" y="11" width="8" height="11" rx="1.5" fill="currentColor" />
      </svg>
      <div className="flex flex-col">
        <span className="text-[15px] font-semibold tracking-[0.12em] text-neutral-950 uppercase sm:text-base">
          Shivamani
        </span>
        <span className="mt-0.5 text-[9px] font-medium tracking-[0.3em] text-neutral-500 uppercase">
          Mobiles
        </span>
      </div>
    </Link>
  )
}
