/**
 * Transform cleaned event-registration rows into Organization records.
 *
 * The registration sheet has one row per PERSON with these columns:
 *   Name, Email, Phone Number, Organization, Role, Seeking Assistance,
 *   Providing Assistance, Location, Clients Served
 *
 * One organization may appear on several rows (multiple participants), may
 * serve several counties, and may both seek and provide assistance. Rows are
 * grouped by a normalized organization name so distinct contacts are kept
 * while the organization appears once in the directory.
 *
 * All category assignments produced here are keyword heuristics and every
 * record is marked `imported-unverified`. Free text from the sheet is preserved
 * in `seekingDetail` / `providingDetail` so a reviewer can correct categories.
 *
 * This module has no browser dependencies and is used by
 * `scripts/import-participants.ts`. It can also be unit-tested directly.
 */
import type {
  CountyId,
  Organization,
  OrganizationContact,
  PopulationId,
  SupportAreaId,
} from '../types/organization.ts'
import { slugify, uniqueSlug } from './slug.ts'

export interface ParticipantRow {
  name: string
  email: string
  phone: string
  organization: string
  role: string
  seekingAssistance: string
  providingAssistance: string
  location: string
  clientsServed: string
}

export interface ImportOptions {
  /** Keep participant emails/phones in the output. Default false (public-safe). */
  includePrivateContacts?: boolean
  /** Source label stored on each record. */
  source?: string
}

export interface ImportWarning {
  rowNumber: number
  message: string
}

export interface ImportResult {
  organizations: Organization[]
  warnings: ImportWarning[]
  /** Rows skipped because no organization name was given. */
  skippedRows: ParticipantRow[]
}

/** Accepts header variants such as "Phone", "Phone Number", "Clients served", "Org". */
const HEADER_ALIASES: Record<keyof ParticipantRow, string[]> = {
  name: ['name', 'full name', 'participant', 'participant name'],
  email: ['email', 'email address', 'e mail'],
  phone: ['phone', 'phone number', 'telephone'],
  organization: ['organization', 'org', 'organization name', 'agency', 'company'],
  role: ['role', 'title', 'position', 'job title'],
  seekingAssistance: ['seeking assistance', 'seeking', 'needs', 'what are you seeking'],
  providingAssistance: ['providing assistance', 'providing', 'provides', 'what can you provide'],
  location: ['location', 'county', 'counties', 'service area', 'location s'],
  clientsServed: ['clients served', 'clients', 'populations served', 'who do you serve', 'population'],
}

/** Map objects keyed by normalized headers (see csv.ts) onto ParticipantRow. */
export function toParticipantRows(objects: Record<string, string>[]): ParticipantRow[] {
  return objects.map((obj) => {
    const pick = (key: keyof ParticipantRow): string => {
      for (const alias of HEADER_ALIASES[key]) {
        if (alias in obj && obj[alias] !== undefined) return obj[alias]
      }
      return ''
    }
    return {
      name: pick('name'),
      email: pick('email'),
      phone: pick('phone'),
      organization: pick('organization'),
      role: pick('role'),
      seekingAssistance: pick('seekingAssistance'),
      providingAssistance: pick('providingAssistance'),
      location: pick('location'),
      clientsServed: pick('clientsServed'),
    }
  })
}

const NEGATIVE_ANSWERS = new Set(['', 'n/a', 'na', 'none', 'no', 'n', 'not applicable', '-', 'nothing'])

export function isMeaningful(text: string): boolean {
  return !NEGATIVE_ANSWERS.has(text.trim().toLowerCase())
}

/** Key used to group rows that belong to the same organization. */
export function organizationKey(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\b(the|inc|incorporated|llc|corp|corporation|co|org|organization)\b\.?/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const COUNTY_PATTERNS: Array<[CountyId, RegExp]> = [
  ['montgomery', /montgomery|moco\b|silver spring|rockville|gaithersburg|germantown|bethesda|wheaton|takoma park/i],
  ['prince-georges', /prince\s*george|pg\s*county|pgc\b|hyattsville|largo|bowie|laurel|college park|greenbelt/i],
  ['frederick', /frederick|thurmont|brunswick|urbana|emmitsburg/i],
  ['statewide', /statewide|throughout maryland|all of maryland|maryland[- ]wide|state of maryland|entire state|across maryland/i],
]

export function parseCounties(location: string): CountyId[] {
  const found: CountyId[] = []
  for (const [id, pattern] of COUNTY_PATTERNS) {
    if (pattern.test(location)) found.push(id)
  }
  if (found.length === 0 && isMeaningful(location)) found.push('other')
  return found
}

const POPULATION_PATTERNS: Array<[PopulationId, RegExp]> = [
  ['low-income', /low[- ]income|underserved|poverty|housing|homeless|unhoused|snap|tanf|public assistance|working families/i],
  ['disabilities', /disabilit|accessib|blind|deaf|hard of hearing|special needs|neurodiver|autis|developmental/i],
  ['older-adults', /senior|elder|older adult|aging|ageing|retire|\b(55|60|62|65)\s*\+/i],
  ['youth', /youth|student|children|child\b|kids|teen|young people|young adult|k-12|school/i],
  ['english-learners', /english[- ]language|\besl\b|esol|immigrant|refugee|multilingual|newcomer|limited english|non[- ]english|spanish[- ]speaking/i],
  ['veterans', /veteran|military|service member|armed forces/i],
  ['formerly-incarcerated', /incarcerat|re-?entry|returning citizen|justice[- ]involved|probation|parole/i],
  ['rural', /rural|farm|agricultur|western maryland|eastern shore/i],
]

export function parsePopulations(text: string): PopulationId[] {
  return POPULATION_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([id]) => id)
}

const SUPPORT_AREA_PATTERNS: Array<[SupportAreaId, RegExp]> = [
  ['digital-literacy', /digital literacy|digital skills|digital basics|basic computer|computer literacy|internet basics|online safety|cyber ?security awareness/i],
  ['ai-education', /\bai\b|artificial intelligence|chatgpt|machine learning|generative/i],
  ['curriculum-development', /curricul|lesson plan|course material|instructional design|syllab|training content|learning materials/i],
  ['computer-training', /computer (training|class|course|skills|instruction)|typing|microsoft|google workspace|excel|word processing|coding|programming/i],
  ['device-assistance', /device|laptop|chromebook|tablet|hotspot|hardware|refurbish|computers? (for|to)|equipment/i],
  ['digital-navigation', /navigat|enroll|benefit|affordable connectivity|acp\b|internet access|broadband|internet service|telehealth|online services|portal/i],
  ['technology-support', /tech(nical)? support|it support|help ?desk|troubleshoot|repair|maintenance|it services/i],
  ['workforce-development', /workforce|job|career|employment|certification|resume|apprentice|work ?readiness/i],
  ['community-outreach', /outreach|awareness|promot|reach (the|our|under)|engagement|canvass|trusted messenger|referral/i],
]

export function parseSupportAreas(text: string): SupportAreaId[] {
  if (!isMeaningful(text)) return []
  return SUPPORT_AREA_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([id]) => id)
}

function cleanOrNull(value: string): string | null {
  const v = value.trim()
  return v === '' ? null : v
}

function uniqueStrings(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.map((v) => (v ?? '').trim()).filter(Boolean)))
}

export function importParticipants(rows: ParticipantRow[], options: ImportOptions = {}): ImportResult {
  const includePrivate = options.includePrivateContacts ?? false
  const source = options.source ?? 'Capital Counties Digital Resource Fair registration sheet (imported)'
  const warnings: ImportWarning[] = []
  const skippedRows: ParticipantRow[] = []
  const groups = new Map<string, { displayName: string; rows: Array<{ row: ParticipantRow; rowNumber: number }> }>()

  rows.forEach((row, index) => {
    const rowNumber = index + 2 // 1-based, accounting for the header row
    const key = organizationKey(row.organization)
    if (!key) {
      skippedRows.push(row)
      warnings.push({ rowNumber, message: 'No organization name; row skipped. Resolve manually.' })
      return
    }
    const group = groups.get(key)
    if (group) {
      group.rows.push({ row, rowNumber })
    } else {
      groups.set(key, { displayName: row.organization.trim(), rows: [{ row, rowNumber }] })
    }
  })

  const takenSlugs = new Set<string>()
  const organizations: Organization[] = []
  let counter = 1

  for (const group of groups.values()) {
    const rowsInGroup = group.rows.map((r) => r.row)
    const seekingTexts = uniqueStrings(rowsInGroup.map((r) => r.seekingAssistance).filter(isMeaningful))
    const providingTexts = uniqueStrings(rowsInGroup.map((r) => r.providingAssistance).filter(isMeaningful))
    const locationTexts = uniqueStrings(rowsInGroup.map((r) => r.location))
    const clientTexts = uniqueStrings(rowsInGroup.map((r) => r.clientsServed))

    const counties = Array.from(new Set(locationTexts.flatMap(parseCounties)))
    const populations = Array.from(new Set(clientTexts.flatMap(parsePopulations)))
    const requested = Array.from(new Set(seekingTexts.flatMap(parseSupportAreas)))
    const offered = Array.from(new Set(providingTexts.flatMap(parseSupportAreas)))

    const contacts: OrganizationContact[] = rowsInGroup.map((r) => ({
      name: cleanOrNull(r.name),
      role: cleanOrNull(r.role),
      email: includePrivate ? cleanOrNull(r.email) : null,
      phone: includePrivate ? cleanOrNull(r.phone) : null,
    }))
    const [primary, ...additional] = contacts

    if (counties.length === 0) {
      warnings.push({ rowNumber: group.rows[0].rowNumber, message: `"${group.displayName}": no location recognized.` })
    }
    if (seekingTexts.length > 0 && requested.length === 0) {
      warnings.push({ rowNumber: group.rows[0].rowNumber, message: `"${group.displayName}": seeking text did not map to a category; review seekingDetail.` })
    }
    if (providingTexts.length > 0 && offered.length === 0) {
      warnings.push({ rowNumber: group.rows[0].rowNumber, message: `"${group.displayName}": providing text did not map to a category; review providingDetail.` })
    }

    const id = `imp-${String(counter).padStart(3, '0')}`
    counter += 1

    organizations.push({
      id,
      slug: uniqueSlug(slugify(group.displayName), takenSlugs),
      name: group.displayName,
      description: null,
      contactName: primary?.name ?? null,
      contactRole: primary?.role ?? null,
      email: primary?.email ?? null,
      phone: primary?.phone ?? null,
      website: null,
      additionalContacts: additional,
      seekingAssistance: seekingTexts.length > 0,
      providingAssistance: providingTexts.length > 0,
      counties,
      serviceAreas: locationTexts,
      populationsServed: populations,
      offeredServices: offered,
      requestedServices: requested,
      providingDetail: providingTexts.length ? providingTexts.join(' / ') : null,
      seekingDetail: seekingTexts.length ? seekingTexts.join(' / ') : null,
      collaborationInterests: [],
      contactPubliclyApproved: null,
      recordStatus: 'imported-unverified',
      source,
      lastVerifiedAt: null,
    })
  }

  organizations.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
  return { organizations, warnings, skippedRows }
}
