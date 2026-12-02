import type { ReactNode } from 'react'
import { cn } from '../../utils/cn.ts'

type Tone = 'neutral' | 'teal' | 'gold' | 'outline'

const tones: Record<Tone, string> = {
  neutral: 'bg-surface text-ink border-line',
  teal: 'bg-pale text-navy border-pale-dark',
  gold: 'bg-gold-light text-gold-dark border-[#EBD3AE]',
  outline: 'bg-white text-ink-muted border-line',
}

interface TagProps {
  children: ReactNode
  tone?: Tone
  className?: string
}

/** Small inline label for categories such as populations served or services. */
export function Tag({ children, tone = 'neutral', className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-2 py-0.5 text-sm leading-5 whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

interface TagListProps {
  items: string[]
  tone?: Tone
  /** Show at most this many, then a "+N more" tag. */
  max?: number
  label?: string
}

export function TagList({ items, tone = 'neutral', max, label }: TagListProps) {
  if (items.length === 0) return null
  const visible = max ? items.slice(0, max) : items
  const hidden = items.length - visible.length
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={label}>
      {visible.map((item) => (
        <li key={item}>
          <Tag tone={tone}>{item}</Tag>
        </li>
      ))}
      {hidden > 0 && (
        <li>
          <Tag tone="outline">+{hidden} more</Tag>
        </li>
      )}
    </ul>
  )
}
