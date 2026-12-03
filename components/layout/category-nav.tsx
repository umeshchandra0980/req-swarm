import Link from 'next/link'
import { categoryNav } from '@/data/navigation'

export function CategoryNav() {
  return (
    <nav aria-label="Smartphone categories" className="hidden border-t border-border md:block">
      <ul className="mx-auto flex max-w-7xl items-center gap-8 overflow-x-auto px-4 py-2.5 text-sm sm:px-6 lg:px-8">
        {categoryNav.map((link) => (
          <li key={link.href} className="shrink-0">
            <Link href={link.href} className="text-muted-foreground transition-colors hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
