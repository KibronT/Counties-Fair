import type { ReactNode } from 'react'
import { cn } from '../../utils/cn.ts'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: ReactNode
  as?: 'h1' | 'h2' | 'h3'
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({ eyebrow, title, description, as = 'h2', align = 'left', className }: SectionHeadingProps) {
  const Heading = as
  return (
    <div className={cn(align === 'center' && 'text-center', className)}>
      {eyebrow && <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-teal-dark">{eyebrow}</p>}
      <Heading className={cn('font-bold text-navy', as === 'h1' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl')}>
        {title}
      </Heading>
      {description && <div className="mt-2 max-w-3xl text-lg text-ink-muted">{description}</div>}
    </div>
  )
}
