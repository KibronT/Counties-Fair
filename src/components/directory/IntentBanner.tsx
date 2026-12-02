import { Compass, X } from 'lucide-react'
import type { CollaborationIntent } from '../../types/filters.ts'

const MESSAGES: Record<CollaborationIntent, { title: string; body: string }> = {
  'find-providers': {
    title: 'Showing organizations that indicated they can provide assistance',
    body: 'Based on what representatives reported at the fair. Specific services have not yet been confirmed, so add a location or population to narrow the list, then contact organizations directly.',
  },
  'find-seekers': {
    title: 'Showing organizations that indicated they are seeking assistance',
    body: 'Based on what representatives reported at the fair. Specific needs have not yet been confirmed.',
  },
  'my-county': {
    title: 'Showing organizations in the location you selected',
    body: 'Organizations that marked “Throughout Maryland” are listed under that option. Change the location filter to compare areas.',
  },
  community: {
    title: 'Showing organizations serving the population you selected',
    body: 'Change the population filter to compare communities, or add an assistance status.',
  },
  both: {
    title: 'Showing organizations that both seek and provide assistance',
    body: 'These organizations may be the most natural partners for reciprocal collaboration.',
  },
}

interface IntentBannerProps {
  intent: CollaborationIntent
  onDismiss: () => void
}

/** Contextual note shown when the user arrives from a Collaborate page shortcut. */
export function IntentBanner({ intent, onDismiss }: IntentBannerProps) {
  const msg = MESSAGES[intent]
  return (
    <div className="flex items-start gap-3 rounded-md border border-teal/40 bg-pale px-4 py-3 text-navy" role="note">
      <Compass size={20} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
      <div className="flex-1 text-sm">
        <p className="font-semibold">{msg.title}</p>
        <p className="mt-0.5">{msg.body}</p>
      </div>
      <button type="button" onClick={onDismiss} className="rounded-sm p-1 text-navy hover:bg-pale-dark" aria-label="Dismiss this note">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
