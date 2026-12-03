import { BrandLogo } from '@/components/layout/brand-logo'
import { CategoryNav } from '@/components/layout/category-nav'
import { HeaderActions } from '@/components/layout/header-actions'
import { MobileMenu } from '@/components/layout/mobile-menu'
import { SiteSearch } from '@/components/layout/site-search'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <MobileMenu />
        <BrandLogo />
        <SiteSearch className="mx-auto hidden max-w-md flex-1 md:block" />
        <div className="ml-auto flex items-center md:ml-0">
          <HeaderActions />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SiteSearch />
      </div>
      <CategoryNav />
    </header>
  )
}
