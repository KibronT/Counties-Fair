import { FlaskConical, Info } from 'lucide-react'
import type { ReactNode } from 'react'

interface PrototypeBannerProps {
  /** Short label in the pill, e.g. "Prototype" or "Preview". */
  label?: string
  tone?: 'demo' | 'data'
  children?: ReactNode
}

/** Site-wide data-status strip rendered under the header. */
export function PrototypeBanner({ label = 'Prototype', tone = 'demo', children }: PrototypeBannerProps) {
  const Icon = tone === 'demo' ? FlaskConical : Info
  return (
    <div className="border-b border-line bg-surface text-ink">
      <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-1.5 text-sm sm:px-6 lg:px-8">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-navy px-1.5 py-0.5 text-xs font-semibold text-white">
          <Icon size={12} aria-hidden="true" />
          {label}
        </span>
        <p>
          {children ??
            'Organizations shown are illustrative examples. Verified participant records will replace them once confirmed.'}
        </p>
      </div>
    </div>
  )
}
