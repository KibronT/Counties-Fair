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

/** A profile section: heading plus body, separated from neighbors by a rule rather than a box. */
export function ProfileSection({ title, icon: Icon, children, emptyMessage, isEmpty = false }: ProfileSectionProps) {
  const id = `section-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`
  return (
    <section className="border-t border-line py-6 first:border-t-0 first:pt-0" aria-labelledby={id}>
      <h2 id={id} className="flex items-center gap-2 text-xl font-bold text-navy">
        {Icon && <Icon size={20} className="text-teal-dark" aria-hidden="true" />}
        {title}
      </h2>
      <div className="mt-3">
        {isEmpty ? <p className="italic text-ink-muted">{emptyMessage ?? 'Not yet provided.'}</p> : children}
      </div>
    </section>
  )
}
