'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { categoryNav, mainNav } from '@/data/navigation'

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setIsOpen(true)}>
        <Menu className="size-5" />
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>Browse smartphones, accessories and offers.</SheetDescription>
          </SheetHeader>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-3 pb-6">
            <p className="px-2 pt-4 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">Shop</p>
            {categoryNav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-2 py-3 text-base transition-colors hover:bg-secondary"
              >
                {link.label}
              </Link>
            ))}
            <p className="px-2 pt-6 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">Explore</p>
            {mainNav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-2 py-3 text-base transition-colors hover:bg-secondary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  )
}
