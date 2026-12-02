/**
 * Core data model for the directory.
 *
 * Every organization record carries a `recordStatus` so the UI can clearly
 * distinguish verified information from unverified imports and illustrative
 * demo content. Unknown values are always `null` or an empty array; the UI
 * must never invent content to fill gaps.
 */

/** Location filter values. `statewide` = "Throughout Maryland", `other` = "Other MD/DC/VA". */
export type CountyId =
  | 'montgomery'
  | 'prince-georges'
  | 'frederick'
  | 'statewide'
  | 'other'

export type PopulationId =
  | 'low-income'
  | 'disabilities'
  | 'older-adults'
  | 'youth'
  | 'english-learners'
  | 'veterans'
  | 'formerly-incarcerated'
  | 'rural'

export type SupportAreaId =
  | 'digital-literacy'
  | 'ai-education'
  | 'curriculum-development'
  | 'computer-training'
  | 'device-assistance'
  | 'digital-navigation'
  | 'technology-support'
  | 'workforce-development'
  | 'community-outreach'

/**
 * - `verified`: reviewed and confirmed with the organization.
 * - `imported-unverified`: generated from the event registration sheet, not yet confirmed.
 * - `illustrative-demo`: fictional sample record used only to demonstrate the prototype.
 */
export type RecordStatus = 'verified' | 'imported-unverified' | 'illustrative-demo'

/** A person associated with an organization (an event participant, for example). */
export interface OrganizationContact {
  name: string | null
  role: string | null
  email: string | null
  phone: string | null
}

export interface Organization {
  id: string
  /** URL-safe identifier used in `/directory/:slug`. */
  slug: string
  name: string
  description: string | null

  /** Primary contact. Only displayed when `contactPubliclyApproved` is true. */
  contactName: string | null
  contactRole: string | null
  email: string | null
  phone: string | null
  website: string | null
  /** Additional participants from the same organization (the roster can hold several people per org). */
  additionalContacts: OrganizationContact[]

  seekingAssistance: boolean
  providingAssistance: boolean

  /** Structured location filter values. An organization can span several. */
  counties: CountyId[]
  /** Free-text service areas, e.g. "Silver Spring", "Statewide", "Washington, DC". */
  serviceAreas: string[]

  populationsServed: PopulationId[]

  /** Structured categories (used by filters). */
  offeredServices: SupportAreaId[]
  requestedServices: SupportAreaId[]
  /** Free text preserved from the registration sheet's "Providing Assistance" / "Seeking Assistance" columns. */
  providingDetail: string | null
  seekingDetail: string | null

  /** Short statements describing the kinds of collaboration the organization is open to. */
  collaborationInterests: string[]

  /** `true` = may display person-level contact details; `false` = do not; `null` = unknown. */
  contactPubliclyApproved: boolean | null
  recordStatus: RecordStatus
  /** Where this record came from (e.g. "Illustrative sample data", "Event registration sheet, Nov 2026"). */
  source: string
  /** ISO date string, or null if never verified. */
  lastVerifiedAt: string | null
}
