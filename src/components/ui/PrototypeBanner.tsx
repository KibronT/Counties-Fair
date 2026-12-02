import { FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'

/** Site-wide reminder that illustrative data is in use. Rendered under the header. */
export function PrototypeBanner({ children }: { children?: ReactNode }) {
  return (
    <div className="border-b border-gold/50 bg-gold-light text-gold-dark">
      <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-sm sm:px-6 lg:px-8">
        <FlaskConical size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">Prototype.</span>{' '}
          {children ??
            'Organizations shown are illustrative examples. Verified participant records will replace them once confirmed.'}
        </p>
      </div>
    </div>
  )
}
