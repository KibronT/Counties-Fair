import { HandHelping, Handshake } from 'lucide-react'
import type { Organization } from '../../types/organization.ts'
import { cn } from '../../utils/cn.ts'

interface StatusBadgesProps {
  organization: Pick<Organization, 'seekingAssistance' | 'providingAssistance'>
  size?: 'sm' | 'md'
}

/**
 * Seeking / Providing badges. Both badges are shown for organizations that do
 * both. Every badge carries text and an icon, so status is never conveyed by
 * color alone.
 */
export function StatusBadges({ organization, size = 'sm' }: StatusBadgesProps) {
  const { seekingAssistance, providingAssistance } = organization
  const sizeClasses = size === 'md' ? 'px-2.5 py-1 text-sm' : 'px-2 py-0.5 text-xs'
  const iconSize = size === 'md' ? 16 : 14

  if (!seekingAssistance && !providingAssistance) {
    return (
      <span className={cn('inline-flex items-center rounded-sm border border-line bg-white font-semibold text-ink-muted', sizeClasses)}>
        Status not recorded
      </span>
    )
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {providingAssistance && (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-sm border border-teal/40 bg-pale font-semibold text-navy uppercase tracking-wide',
            sizeClasses,
          )}
        >
          <HandHelping size={iconSize} aria-hidden="true" />
          Providing
        </span>
      )}
      {seekingAssistance && (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-sm border border-gold/60 bg-gold-light font-semibold text-gold-dark uppercase tracking-wide',
            sizeClasses,
          )}
        >
          <Handshake size={iconSize} aria-hidden="true" />
          Seeking
        </span>
      )}
    </div>
  )
}

