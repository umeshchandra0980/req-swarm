import { siteInfo } from '@/data/navigation'

export function AnnouncementBar() {
  return (
    <div className="border-b border-border bg-secondary">
      <p className="mx-auto flex min-h-9 max-w-7xl items-center justify-center px-4 py-2 text-center text-xs font-medium text-foreground sm:text-sm">
        {siteInfo.announcement}
      </p>
    </div>
  )
}
