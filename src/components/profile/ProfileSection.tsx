import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface ProfileSectionProps {
  title: string
  icon?: LucideIcon
  children: ReactNode
  /** Shown when the section has no verified content. */
  emptyMessage?: string
  isEmpty?: boolean
}

export function ProfileSection({ title, icon: Icon, children, emptyMessage, isEmpty = false }: ProfileSectionProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 sm:p-6" aria-labelledby={`section-${title.replace(/\s+/g, '-').toLowerCase()}`}>
      <h2
        id={`section-${title.replace(/\s+/g, '-').toLowerCase()}`}
        className="flex items-center gap-2 text-lg font-bold text-navy"
      >
        {Icon && <Icon size={20} className="text-teal-dark" aria-hidden="true" />}
        {title}
      </h2>
      <div className="mt-3">
        {isEmpty ? <p className="italic text-ink-muted">{emptyMessage ?? 'Not yet provided.'}</p> : children}
      </div>
    </section>
  )
}
