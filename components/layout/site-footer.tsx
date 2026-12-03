import Link from 'next/link'
import { BrandLogo } from '@/components/layout/brand-logo'
import { footerNav, siteInfo } from '@/data/navigation'

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary pb-24 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
        <div className="flex flex-col gap-6">
          <BrandLogo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Premium smartphones, honest advice and careful after-sale service for customers across India.
          </p>
          <address className="flex flex-col gap-1 text-sm text-muted-foreground not-italic">
            <span>{siteInfo.address}</span>
            <a href={`tel:${siteInfo.phone.replace(/\s/g, '')}`} className="hover:text-foreground">
              {siteInfo.phone}
            </a>
            <a href={`mailto:${siteInfo.email}`} className="hover:text-foreground">
              {siteInfo.email}
            </a>
            <span>{siteInfo.hours}</span>
          </address>
        </div>

        {footerNav.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3 text-sm">
            <p className="font-semibold text-foreground">{column.title}</p>
            {column.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-8 text-xs text-muted-foreground sm:px-6 lg:px-8">
          © {new Date().getFullYear()} {siteInfo.name}. Design prototype with dummy data. Prices and offers are
          illustrative.
        </p>
      </div>
    </footer>
  )
}
