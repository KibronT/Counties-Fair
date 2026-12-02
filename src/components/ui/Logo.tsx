import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.ts'

/** Network-inspired wordmark. Neutral working identity; no official seal or government branding. */
export function Logo({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <Link
      to="/"
      className={cn('inline-flex items-center gap-2.5 rounded-sm', className)}
      aria-label="Capital Counties Digital Resource Network, home"
    >
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect width="32" height="32" rx="6" fill={inverse ? '#E7F0F4' : '#123D59'} />
        <g stroke={inverse ? '#123D59' : '#E7F0F4'} strokeWidth="2" fill="none" strokeLinecap="round">
          <line x1="9" y1="22" x2="16" y2="11" />
          <line x1="16" y1="11" x2="23" y2="22" />
          <line x1="9" y1="22" x2="23" y2="22" />
        </g>
        <circle cx="16" cy="11" r="3.2" fill="#D69B48" />
        <circle cx="9" cy="22" r="3.2" fill={inverse ? '#123D59' : '#E7F0F4'} />
        <circle cx="23" cy="22" r="3.2" fill={inverse ? '#123D59' : '#E7F0F4'} />
      </svg>
      <span className={cn('flex flex-col leading-tight', inverse ? 'text-white' : 'text-navy')}>
        <span className="text-base font-bold tracking-tight sm:text-lg">Capital Counties</span>
        <span className={cn('text-xs font-semibold uppercase tracking-wider', inverse ? 'text-pale' : 'text-teal-dark')}>
          Digital Resource Network
        </span>
      </span>
    </Link>
  )
}
