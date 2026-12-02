import type { Organization } from '../types/organization.ts'

type AssistanceFields = Pick<Organization, 'seekingAssistance' | 'providingAssistance'>

/**
 * Plain-language status line used on profile pages. Wording makes clear the
 * status is what the organization reported, not an independently confirmed
 * service offering or current availability.
 */
export function statusSentence(org: AssistanceFields): string {
  if (org.seekingAssistance && org.providingAssistance) return 'Indicated that it is seeking assistance and can provide assistance'
  if (org.providingAssistance) return 'Indicated that it can provide assistance'
  if (org.seekingAssistance) return 'Indicated that it is seeking assistance'
  if (org.seekingAssistance === false && org.providingAssistance === false) return 'Did not indicate seeking or providing assistance'
  return 'Assistance status not recorded'
}

/** Lowercase a label's first letter for use mid-sentence, leaving acronyms such as "AI" intact. */
export function midSentence(label: string): string {
  return label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())
}

/** Neutral stand-in used where no verified description exists. Never invents services. */
export function fallbackDescription(org: Pick<Organization, 'recordStatus'>): string {
  return org.recordStatus === 'illustrative-demo'
    ? 'Description not yet provided.'
    : 'Participating organization in the Capital Counties Digital Resource Fair.'
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}
