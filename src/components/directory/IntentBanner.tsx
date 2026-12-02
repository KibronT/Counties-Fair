import { Compass, X } from 'lucide-react'
import type { CollaborationIntent } from '../../types/filters.ts'

const MESSAGES: Record<CollaborationIntent, { title: string; body: string; demo?: boolean }> = {
  'need-training': {
    title: 'Showing organizations that provide training or instructors',
    body: 'Filtered to providers of digital literacy or computer training. Add a location or community to narrow further.',
  },
  'provide-training': {
    title: 'Showing organizations looking for training',
    body: 'Filtered to organizations seeking digital literacy or computer training. These may be venues, partners, or audiences for your programs.',
  },
  curriculum: {
    title: 'Showing organizations involved in curriculum development',
    body: 'Includes organizations offering curricula and organizations seeking to develop or adapt one.',
    demo: true,
  },
  'need-devices': {
    title: 'Showing organizations that provide devices or technical support',
    body: 'Filtered to providers of device assistance or technology support.',
  },
  'provide-devices': {
    title: 'Showing organizations that need devices or technical support',
    body: 'Filtered to organizations seeking device assistance or technology support.',
  },
  'reach-community': {
    title: 'Showing organizations serving the community you selected',
    body: 'Change the population filter to compare communities, or add a support area.',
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
        {msg.demo && (
          <p className="mt-1 text-gold-dark">
            Curriculum development is an illustrative category in this prototype. The organizations shown are demo
            records, not confirmed event participants.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-sm p-1 text-navy hover:bg-pale-dark"
        aria-label="Dismiss this note"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
