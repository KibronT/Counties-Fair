import type { Organization } from '../types/organization.ts'

/** Plain-language status line used on profile pages. */
export function statusSentence(org: Pick<Organization, 'seekingAssistance' | 'providingAssistance'>): string {
  if (org.seekingAssistance && org.providingAssistance) return 'Provides assistance and is seeking assistance'
  if (org.providingAssistance) return 'Provides assistance'
  if (org.seekingAssistance) return 'Seeking assistance'
  return 'Status not recorded'
}

/** Lowercase a label's first letter for use mid-sentence, leaving acronyms such as "AI" intact. */
export function midSentence(label: string): string {
  return label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())
}
