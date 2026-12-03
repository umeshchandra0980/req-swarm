import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from '@/components/layout/breadcrumbs'

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs: Crumb[]
  children?: ReactNode
}

export function PageHeader({ title, description, breadcrumbs, children }: PageHeaderProps) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs items={breadcrumbs} />
        <div className="flex max-w-3xl flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
          {description && <p className="text-lg leading-relaxed text-muted-foreground text-pretty">{description}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}
