import type { CountyId, PopulationId } from './organization.ts'

/**
 * PRIVATE participant record: one per roster row. Contains personal contact
 * details and transcription notes. Written only to `data-import/output/`
 * (git-ignored) and never imported by the website.
 */
export interface ParticipantRecord {
  /** Stable id derived from the Excel row number, e.g. "row-13". */
  id: string
  excelRow: number
  /** Original roster page number (column A). */
  page: number | null

  name: string | null
  email: string | null
  phone: string | null
  role: string | null

  /** Organization exactly as written on the roster. */
  organizationNameOriginal: string | null
  /** Organization name after approved corrections from the overrides file (null if unresolved). */
  organizationNameResolved: string | null
  /** Public organization this participant is grouped under, or null while unresolved. */
  organizationId: string | null

  /** Original Yes/No text. */
  seekingResponse: string | null
  providingResponse: string | null
  /** Interpreted responses; null when the cell was blank or unrecognized. */
  seekingAssistance: boolean | null
  providingAssistance: boolean | null

  counties: CountyId[]
  populations: PopulationId[]

  /** Column V exactly as written. */
  reviewNotes: string | null
  /** Every source cell keyed by its column heading, untouched apart from trimming. */
  sourceValues: Record<string, string>

  /** Importer-generated review flags for this row. */
  flags: string[]

  /** Whether this person's details may be published. Defaults to null (unknown). */
  contactPubliclyApproved: boolean | null
}
