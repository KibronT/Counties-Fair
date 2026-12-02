import type { ReactNode } from 'react'
import { cn } from '../../utils/cn.ts'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: ReactNode
  as?: 'h1' | 'h2' | 'h3'
  className?: string
}

export function SectionHeading({ eyebrow, title, description, as = 'h2', className }: SectionHeadingProps) {
  const Heading = as
  return (
    <div className={className}>
      {eyebrow && <p className="mb-1 text-base font-semibold text-teal-dark">{eyebrow}</p>}
      <Heading className={cn('font-bold text-navy', as === 'h1' ? 'text-3xl sm:text-[2.5rem]' : 'text-2xl sm:text-3xl')}>
        {title}
      </Heading>
      {description && <div className="mt-2 max-w-3xl text-lg text-ink-muted">{description}</div>}
    </div>
  )
}
