import { SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-md border border-dashed border-line-strong bg-white px-6 py-12 text-center">
      <SearchX size={36} className="mx-auto text-teal" aria-hidden="true" />
      <h3 className="mt-3 text-xl font-bold text-navy">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-ink-muted">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
