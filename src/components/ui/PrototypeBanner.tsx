import { FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'

/** Site-wide reminder that illustrative data is in use. Rendered under the header. */
export function PrototypeBanner({ children }: { children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-surface text-ink">
      <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-1.5 text-sm sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1 rounded-sm bg-navy px-1.5 py-0.5 text-xs font-semibold text-white">
          <FlaskConical size={12} aria-hidden="true" />
          Prototype
        </span>
        <p>
          {children ??
            'Organizations shown are illustrative examples. Verified participant records will replace them once confirmed.'}
        </p>
      </div>
    </div>
  )
}
