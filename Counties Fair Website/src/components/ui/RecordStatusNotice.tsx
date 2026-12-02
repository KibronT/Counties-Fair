import { FlaskConical, Info, ShieldCheck } from 'lucide-react'
import type { RecordStatus } from '../../types/organization.ts'
import { RECORD_STATUS_LABELS } from '../../data/taxonomies.ts'
import { cn } from '../../utils/cn.ts'

const styles: Record<RecordStatus, { box: string; Icon: typeof Info }> = {
  verified: { box: 'border-teal/40 bg-pale text-navy', Icon: ShieldCheck },
  'imported-unverified': { box: 'border-line-strong bg-surface text-ink', Icon: Info },
  'illustrative-demo': { box: 'border-gold/60 bg-gold-light text-gold-dark', Icon: FlaskConical },
}

/** Compact inline label for cards. */
export function RecordStatusTag({ status }: { status: RecordStatus }) {
  const { box, Icon } = styles[status]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-semibold', box)}>
      <Icon size={13} aria-hidden="true" />
      {RECORD_STATUS_LABELS[status].label}
    </span>
  )
}

/** Full-width explanatory notice for profile pages. */
export function RecordStatusNotice({ status, source }: { status: RecordStatus; source?: string }) {
  const { box, Icon } = styles[status]
  const meta = RECORD_STATUS_LABELS[status]
  return (
    <aside className={cn('flex gap-3 rounded-md border px-4 py-3 text-sm', box)} aria-label="Record status">
      <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{meta.label}</p>
        <p>{meta.description}</p>
        {source && <p className="mt-1 opacity-90">Source: {source}</p>}
      </div>
    </aside>
  )
}
