/**
 * Roster import logic: turns rows from the event participant workbook into
 *
 *   1. PRIVATE participant records (one per row, every column preserved),
 *   2. organization records grouped from those participants, and
 *   3. a PUBLIC dataset containing only organization-level information that is
 *      safe to publish (no names, emails, phones or review notes unless
 *      explicitly approved in the overrides file).
 *
 * The module is browser-free and dependency-free so it can be unit-tested and
 * reused by `scripts/import-participants.ts`. Nothing here guesses: unknown
 * values stay null/empty and are flagged for human review.
 *
 * Workbook layout (worksheet "Participants", 22 columns, see EXPECTED_HEADERS):
 *   A Page  B Name  C Email  D Phone Number  E Organization  F Role
 *   G Seeking Assistance  H Providing Assistance
 *   I Frederick Co. (F)  J Montgomery Co. (M)  K Prince George's Co. (P)
 *   L Throughout MD (MD)  M Other counties / DC / VA (O)
 *   N Low Income (L)  O Disabilities (D)  P Seniors (S)  Q Youth (Y)  R ESL (E)
 *   S Veterans (V)  T Formerly Incarcerated (F)  U Rural (R)
 *   V Review Notes
 * Letter codes are interpreted per column: "F" under Frederick Co. is a county,
 * "F" under Formerly Incarcerated is a population.
 */
import type {
  CountyId,
  DatasetMeta,
  Organization,
  OrganizationContact,
  PopulationId,
  PublicDataset,
  RecordStatus,
  SupportAreaId,
} from '../types/organization.ts'
import type { ParticipantRecord } from '../types/participant.ts'
import { slugify, uniqueSlug } from './slug.ts'

// ---------------------------------------------------------------------------
// Column definitions
// ---------------------------------------------------------------------------

export const EXPECTED_HEADERS = [
  'Page',
  'Name',
  'Email',
  'Phone Number',
  'Organization',
  'Role',
  'Seeking Assistance',
  'Providing Assistance',
  'Frederick Co.',
  'Montgomery Co.',
  "Prince George's Co.",
  'Throughout MD',
  'Other counties / DC / VA',
  'Low Income',
  'Disabilities',
  'Seniors',
  'Youth',
  'ESL',
  'Veterans',
  'Formerly Incarcerated',
  'Rural',
  'Review Notes',
] as const

export type RosterHeader = (typeof EXPECTED_HEADERS)[number]

const COL: Record<RosterHeader, number> = Object.fromEntries(EXPECTED_HEADERS.map((h, i) => [h, i])) as Record<
  RosterHeader,
  number
>

export interface CodeColumn<T extends string> {
  header: RosterHeader
  /** The letter code that marks a selection in this column. */
  code: string
  id: T
}

export const GEO_COLUMNS: CodeColumn<CountyId>[] = [
  { header: 'Frederick Co.', code: 'F', id: 'frederick' },
  { header: 'Montgomery Co.', code: 'M', id: 'montgomery' },
  { header: "Prince George's Co.", code: 'P', id: 'prince-georges' },
  { header: 'Throughout MD', code: 'MD', id: 'statewide' },
  { header: 'Other counties / DC / VA', code: 'O', id: 'other' },
]

export const POPULATION_COLUMNS: CodeColumn<PopulationId>[] = [
  { header: 'Low Income', code: 'L', id: 'low-income' },
  { header: 'Disabilities', code: 'D', id: 'disabilities' },
  { header: 'Seniors', code: 'S', id: 'older-adults' },
  { header: 'Youth', code: 'Y', id: 'youth' },
  { header: 'ESL', code: 'E', id: 'english-learners' },
  { header: 'Veterans', code: 'V', id: 'veterans' },
  { header: 'Formerly Incarcerated', code: 'F', id: 'formerly-incarcerated' },
  { header: 'Rural', code: 'R', id: 'rural' },
]

/** Header comparison ignores case, curly quotes, trailing periods and extra spaces. */
export function normalizeHeader(header: string): string {
  return header
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\.$/, '')
    .trim()
    .toLowerCase()
}

export interface HeaderValidation {
  ok: boolean
  problems: string[]
}

export function validateHeaders(headers: string[]): HeaderValidation {
  const problems: string[] = []
  const actual = headers.map(normalizeHeader)
  EXPECTED_HEADERS.forEach((expected, index) => {
    const found = actual[index]
    if (found === undefined) {
      problems.push(`Column ${index + 1} ("${expected}") is missing.`)
    } else if (found !== normalizeHeader(expected)) {
      problems.push(`Column ${index + 1}: expected "${expected}", found "${headers[index]}".`)
    }
  })
  const extras = headers.slice(EXPECTED_HEADERS.length).filter((h) => h.trim() !== '')
  if (extras.length) problems.push(`Unexpected extra column(s): ${extras.map((h) => `"${h}"`).join(', ')}.`)
  return { ok: problems.length === 0, problems }
}

// ---------------------------------------------------------------------------
// Overrides (manually approved corrections; see data-import/overrides.json)
// ---------------------------------------------------------------------------

export interface RowOverride {
  /** Corrected organization name for this row (fixes a transcription problem before grouping). */
  organization?: string
  /** Explicit decision about publishing this person's details. */
  contactPubliclyApproved?: boolean
  note?: string
}

export interface MergeRule {
  /** Canonical organization name (as it should appear in the directory). */
  into: string
  /** Other spellings that refer to the same organization. */
  from: string[]
  /** Only approved merges are applied; unapproved ones are reported as pending. */
  approved: boolean
  note?: string
}

export interface ApprovedContact {
  /** Excel row of the participant whose details may be shown. */
  excelRow: number
  publishName?: boolean
  publishRole?: boolean
  publishEmail?: boolean
  publishPhone?: boolean
}

export interface OrganizationOverride {
  /** Display name (keeps the id and URL stable when a name is corrected). */
  name?: string
  slug?: string
  aliases?: string[]
  description?: string
  website?: string
  offeredServices?: SupportAreaId[]
  requestedServices?: SupportAreaId[]
  providingDetail?: string
  seekingDetail?: string
  collaborationInterests?: string[]
  /** Only "verified" or "imported-unverified" are accepted. */
  recordStatus?: RecordStatus
  lastVerifiedAt?: string
  /** Set false to hide how many representatives attended. Default true. */
  publishRepresentativeCount?: boolean
  approvedContacts?: ApprovedContact[]
  note?: string
}

export interface Overrides {
  rows?: Record<string, RowOverride>
  merges?: MergeRule[]
  organizations?: Record<string, OrganizationOverride>
}

// ---------------------------------------------------------------------------
// Parsing rows into participant records
// ---------------------------------------------------------------------------

export interface RawRow {
  excelRow: number
  /** Cell text in EXPECTED_HEADERS order (already converted to strings). */
  cells: string[]
}

const PLACEHOLDER_NAMES = /^(n\/?a|none|null|unknown|tbd|-+|\?+)$/i

function clean(value: string | undefined): string | null {
  const v = (value ?? '').replace(/\s+/g, ' ').trim()
  return v === '' ? null : v
}

export function parseYesNo(value: string | null): boolean | null {
  if (value === null) return null
  const v = value.trim().toLowerCase()
  if (['yes', 'y', 'true', 'x'].includes(v)) return true
  if (['no', 'n', 'false'].includes(v)) return false
  return null
}

function decodeCodes<T extends string>(cells: string[], columns: CodeColumn<T>[], flags: string[]): T[] {
  const ids: T[] = []
  for (const column of columns) {
    const raw = clean(cells[COL[column.header]])
    if (raw === null) continue
    if (raw.toUpperCase() === column.code) {
      ids.push(column.id)
    } else {
      flags.push(`Unexpected value "${raw}" in column "${column.header}" (expected "${column.code}" or blank); not interpreted.`)
    }
  }
  return ids
}

export function isRowEmpty(cells: string[]): boolean {
  return cells.every((c) => (c ?? '').trim() === '')
}

export interface ParseResult {
  participants: ParticipantRecord[]
  /** Problems that are not tied to a single row. */
  issues: string[]
}

export function parseParticipants(rows: RawRow[], overrides: Overrides = {}): ParseResult {
  const issues: string[] = []
  const participants: ParticipantRecord[] = []

  for (const row of rows) {
    if (isRowEmpty(row.cells)) continue
    const flags: string[] = []
    const cells = EXPECTED_HEADERS.map((_, i) => (row.cells[i] ?? '').trim())
    const sourceValues: Record<string, string> = {}
    EXPECTED_HEADERS.forEach((h, i) => {
      sourceValues[h] = cells[i]
    })

    const pageRaw = clean(cells[COL.Page])
    const page = pageRaw === null ? null : Number.parseInt(pageRaw, 10)
    if (pageRaw !== null && Number.isNaN(page)) flags.push(`Page value "${pageRaw}" is not a number.`)

    const organizationOriginal = clean(cells[COL.Organization])
    const rowOverride = overrides.rows?.[String(row.excelRow)]
    let organizationResolved: string | null = clean(rowOverride?.organization) ?? organizationOriginal

    if (organizationOriginal === null) {
      flags.push('No organization name on the roster.')
    } else if (PLACEHOLDER_NAMES.test(organizationOriginal)) {
      flags.push(`Organization recorded as "${organizationOriginal}" (placeholder). Needs manual resolution.`)
    } else if (/\[.*\]|\bcut\s*off\b|\btext cut\b/i.test(organizationOriginal)) {
      flags.push(`Organization name appears incomplete ("${organizationOriginal}"). Needs manual resolution.`)
    }
    const unresolvable =
      organizationResolved === null ||
      PLACEHOLDER_NAMES.test(organizationResolved) ||
      /\[.*\]/.test(organizationResolved)
    if (unresolvable) organizationResolved = null
    if (rowOverride?.organization) flags.push(`Organization name corrected via overrides to "${rowOverride.organization}".`)

    const seekingResponse = clean(cells[COL['Seeking Assistance']])
    const providingResponse = clean(cells[COL['Providing Assistance']])
    const seekingAssistance = parseYesNo(seekingResponse)
    const providingAssistance = parseYesNo(providingResponse)
    if (seekingResponse !== null && seekingAssistance === null) flags.push(`Unrecognized Seeking Assistance value "${seekingResponse}".`)
    if (providingResponse !== null && providingAssistance === null) flags.push(`Unrecognized Providing Assistance value "${providingResponse}".`)
    if (seekingResponse === null) flags.push('Seeking Assistance is blank.')
    if (providingResponse === null) flags.push('Providing Assistance is blank.')

    const counties = decodeCodes(cells, GEO_COLUMNS, flags)
    const populations = decodeCodes(cells, POPULATION_COLUMNS, flags)
    if (counties.length === 0) flags.push('No geographic category selected.')
    if (populations.length === 0) flags.push('No population category selected.')

    const reviewNotes = clean(cells[COL['Review Notes']])
    if (reviewNotes) flags.push(`Review note: ${reviewNotes}`)
    if (rowOverride?.note) flags.push(`Override note: ${rowOverride.note}`)

    participants.push({
      id: `row-${row.excelRow}`,
      excelRow: row.excelRow,
      page: page === null || Number.isNaN(page) ? null : page,
      name: clean(cells[COL.Name]),
      email: clean(cells[COL.Email]),
      phone: clean(cells[COL['Phone Number']]),
      role: clean(cells[COL.Role]),
      organizationNameOriginal: organizationOriginal,
      organizationNameResolved: organizationResolved,
      organizationId: null,
      seekingResponse,
      providingResponse,
      seekingAssistance,
      providingAssistance,
      counties,
      populations,
      reviewNotes,
      sourceValues,
      flags,
      contactPubliclyApproved: rowOverride?.contactPubliclyApproved ?? null,
    })
  }

  // Possible duplicate people: same email or phone on more than one row.
  const byEmail = new Map<string, number[]>()
  const byPhone = new Map<string, number[]>()
  for (const p of participants) {
    if (p.email) byEmail.set(p.email.toLowerCase(), [...(byEmail.get(p.email.toLowerCase()) ?? []), p.excelRow])
    const digits = p.phone?.replace(/\D/g, '')
    if (digits && digits.length >= 7) byPhone.set(digits, [...(byPhone.get(digits) ?? []), p.excelRow])
  }
  for (const [, rowsWithSame] of byEmail) {
    if (rowsWithSame.length > 1) {
      for (const r of rowsWithSame) participants.find((p) => p.excelRow === r)?.flags.push(`Same email address appears on rows ${rowsWithSame.join(', ')}; possible duplicate contact.`)
    }
  }
  for (const [, rowsWithSame] of byPhone) {
    if (rowsWithSame.length > 1) {
      for (const r of rowsWithSame) participants.find((p) => p.excelRow === r)?.flags.push(`Same phone number appears on rows ${rowsWithSame.join(', ')}; possible duplicate contact or shared organization line.`)
    }
  }

  return { participants, issues }
}

// ---------------------------------------------------------------------------
// Source-level statistics (computed BEFORE grouping; used for validation)
// ---------------------------------------------------------------------------

export interface SourceStats {
  participantRows: number
  distinctOrganizationNames: number
  seeking: number
  providing: number
  both: number
  seekingOnly: number
  providingOnly: number
  neither: number
  geography: Record<CountyId, number>
  noGeography: number
  populations: Record<PopulationId, number>
  noPopulation: number
  pages: Record<string, number>
}

export function computeSourceStats(participants: ParticipantRecord[]): SourceStats {
  const geography = Object.fromEntries(GEO_COLUMNS.map((c) => [c.id, 0])) as Record<CountyId, number>
  const populations = Object.fromEntries(POPULATION_COLUMNS.map((c) => [c.id, 0])) as Record<PopulationId, number>
  const pages: Record<string, number> = {}
  const names = new Set<string>()
  let seeking = 0
  let providing = 0
  let both = 0
  let seekingOnly = 0
  let providingOnly = 0
  let neither = 0
  let noGeography = 0
  let noPopulation = 0

  for (const p of participants) {
    if (p.organizationNameOriginal) names.add(p.organizationNameOriginal)
    if (p.seekingAssistance) seeking += 1
    if (p.providingAssistance) providing += 1
    if (p.seekingAssistance && p.providingAssistance) both += 1
    else if (p.seekingAssistance) seekingOnly += 1
    else if (p.providingAssistance) providingOnly += 1
    else if (p.seekingAssistance === false && p.providingAssistance === false) neither += 1
    for (const c of p.counties) geography[c] += 1
    for (const pop of p.populations) populations[pop] += 1
    if (p.counties.length === 0) noGeography += 1
    if (p.populations.length === 0) noPopulation += 1
    const pageKey = p.page === null ? 'unknown' : String(p.page)
    pages[pageKey] = (pages[pageKey] ?? 0) + 1
  }

  return {
    participantRows: participants.length,
    distinctOrganizationNames: names.size,
    seeking,
    providing,
    both,
    seekingOnly,
    providingOnly,
    neither,
    geography,
    noGeography,
    populations,
    noPopulation,
    pages,
  }
}

/** Shape of data-import/expected-source-stats.json (all fields optional). */
export type ExpectedStats = Partial<
  Omit<SourceStats, 'geography' | 'populations' | 'pages'> & {
    geography: Partial<Record<CountyId, number>>
    populations: Partial<Record<PopulationId, number>>
    pages: Record<string, number>
  }
>

export interface StatComparison {
  metric: string
  expected: number
  actual: number
  ok: boolean
}

export function compareStats(actual: SourceStats, expected: ExpectedStats): StatComparison[] {
  const rows: StatComparison[] = []
  const scalarKeys: Array<keyof Omit<SourceStats, 'geography' | 'populations' | 'pages'>> = [
    'participantRows',
    'distinctOrganizationNames',
    'seeking',
    'providing',
    'both',
    'seekingOnly',
    'providingOnly',
    'neither',
    'noGeography',
    'noPopulation',
  ]
  for (const key of scalarKeys) {
    const exp = expected[key]
    if (typeof exp === 'number') rows.push({ metric: key, expected: exp, actual: actual[key], ok: exp === actual[key] })
  }
  for (const [id, exp] of Object.entries(expected.geography ?? {})) {
    const act = actual.geography[id as CountyId] ?? 0
    if (typeof exp === 'number') rows.push({ metric: `geography.${id}`, expected: exp, actual: act, ok: exp === act })
  }
  for (const [id, exp] of Object.entries(expected.populations ?? {})) {
    const act = actual.populations[id as PopulationId] ?? 0
    if (typeof exp === 'number') rows.push({ metric: `populations.${id}`, expected: exp, actual: act, ok: exp === act })
  }
  for (const [page, exp] of Object.entries(expected.pages ?? {})) {
    const act = actual.pages[page] ?? 0
    rows.push({ metric: `pages.${page}`, expected: exp, actual: act, ok: exp === act })
  }
  return rows
}

// ---------------------------------------------------------------------------
// Grouping participants into organizations
// ---------------------------------------------------------------------------

/** Exact-name grouping key: case- and whitespace-insensitive, otherwise literal. */
export function exactNameKey(name: string): string {
  return name.replace(/\s+/g, ' ').trim().toLowerCase()
}

export interface OrganizationGroup {
  /** Canonical display name (after approved merges). */
  name: string
  id: string
  participants: ParticipantRecord[]
  /** Distinct original spellings that were grouped here. */
  originalNames: string[]
  flags: string[]
}

export interface PrivateOrganization extends Organization {
  participantIds: string[]
  /** Every representative, regardless of publication approval. Private. */
  representatives: Array<OrganizationContact & { excelRow: number; contactPubliclyApproved: boolean | null }>
  originalNames: string[]
  reviewFlags: string[]
}

export interface GroupingResult {
  groups: OrganizationGroup[]
  /** Participants that could not be assigned to an organization. */
  unresolved: ParticipantRecord[]
  appliedMerges: MergeRule[]
  pendingMerges: MergeRule[]
}

export function groupParticipants(participants: ParticipantRecord[], overrides: Overrides = {}): GroupingResult {
  const appliedMerges = (overrides.merges ?? []).filter((m) => m.approved)
  const pendingMerges = (overrides.merges ?? []).filter((m) => !m.approved)
  const canonicalByKey = new Map<string, string>()
  for (const merge of appliedMerges) {
    canonicalByKey.set(exactNameKey(merge.into), merge.into)
    for (const from of merge.from) canonicalByKey.set(exactNameKey(from), merge.into)
  }

  const groups = new Map<string, OrganizationGroup>()
  const unresolved: ParticipantRecord[] = []

  for (const p of participants) {
    if (!p.organizationNameResolved) {
      unresolved.push(p)
      continue
    }
    const canonical = canonicalByKey.get(exactNameKey(p.organizationNameResolved)) ?? p.organizationNameResolved
    const key = exactNameKey(canonical)
    let group = groups.get(key)
    if (!group) {
      group = { name: canonical, id: `org-${slugify(canonical)}`, participants: [], originalNames: [], flags: [] }
      groups.set(key, group)
    }
    group.participants.push(p)
    if (p.organizationNameOriginal && !group.originalNames.includes(p.organizationNameOriginal)) {
      group.originalNames.push(p.organizationNameOriginal)
    }
    p.organizationId = group.id
  }

  // Conflicting answers within a group are preserved on the participants and summarized here.
  for (const group of groups.values()) {
    const seekingAnswers = new Set(group.participants.map((p) => p.seekingAssistance))
    const providingAnswers = new Set(group.participants.map((p) => p.providingAssistance))
    if (seekingAnswers.has(true) && seekingAnswers.has(false)) {
      group.flags.push('Representatives gave different answers for Seeking Assistance; organization listed as seeking because at least one answered Yes.')
    }
    if (providingAnswers.has(true) && providingAnswers.has(false)) {
      group.flags.push('Representatives gave different answers for Providing Assistance; organization listed as providing because at least one answered Yes.')
    }
    if (group.originalNames.length > 1) {
      group.flags.push(`Grouped from several spellings via approved merge: ${group.originalNames.map((n) => `"${n}"`).join(', ')}.`)
    }
    for (const p of group.participants) {
      for (const f of p.flags) {
        if (/^(Review note|Unexpected value|Organization name)/.test(f)) group.flags.push(`Row ${p.excelRow}: ${f}`)
      }
    }
  }

  const sorted = [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
  return { groups: sorted, unresolved, appliedMerges, pendingMerges }
}

function aggregateAnswer(values: Array<boolean | null>): boolean | null {
  if (values.some((v) => v === true)) return true
  if (values.some((v) => v === false)) return false
  return null
}

function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values))
}

const ALLOWED_STATUS: RecordStatus[] = ['verified', 'imported-unverified']

export interface BuildOptions {
  source: string
}

export interface BuildResult {
  publicOrganizations: Organization[]
  privateOrganizations: PrivateOrganization[]
  /** Problems with the overrides file (unknown ids, bad rows, disallowed values). */
  overrideIssues: string[]
}

/** Create public and private organization records from grouped participants. */
export function buildOrganizations(grouping: GroupingResult, overrides: Overrides, options: BuildOptions): BuildResult {
  const overrideIssues: string[] = []
  const takenSlugs = new Set<string>()
  const publicOrganizations: Organization[] = []
  const privateOrganizations: PrivateOrganization[] = []
  const knownIds = new Set(grouping.groups.map((g) => g.id))
  for (const id of Object.keys(overrides.organizations ?? {})) {
    if (!knownIds.has(id)) overrideIssues.push(`overrides.organizations["${id}"] does not match any imported organization id.`)
  }

  // Reserve pinned slugs first so they can never be taken by an auto-generated one.
  for (const group of grouping.groups) {
    const pinned = overrides.organizations?.[group.id]?.slug
    if (pinned) takenSlugs.add(pinned)
  }

  for (const group of grouping.groups) {
    const ov = overrides.organizations?.[group.id] ?? {}
    const name = clean(ov.name) ?? group.name
    const slug = ov.slug ?? uniqueSlug(slugify(name), takenSlugs)

    let recordStatus: RecordStatus = 'imported-unverified'
    if (ov.recordStatus) {
      if (ALLOWED_STATUS.includes(ov.recordStatus)) recordStatus = ov.recordStatus
      else overrideIssues.push(`overrides.organizations["${group.id}"].recordStatus "${ov.recordStatus}" is not allowed for imported records.`)
    }

    // Approved contacts: only rows listed here ever reach the public record.
    const approved: OrganizationContact[] = []
    for (const ac of ov.approvedContacts ?? []) {
      const participant = group.participants.find((p) => p.excelRow === ac.excelRow)
      if (!participant) {
        overrideIssues.push(`overrides.organizations["${group.id}"].approvedContacts references row ${ac.excelRow}, which is not part of this organization.`)
        continue
      }
      if (participant.contactPubliclyApproved === false) {
        overrideIssues.push(`Row ${ac.excelRow} is listed as an approved contact but overrides.rows marks it contactPubliclyApproved=false; skipped.`)
        continue
      }
      participant.contactPubliclyApproved = true
      approved.push({
        name: ac.publishName === false ? null : participant.name,
        role: ac.publishRole === false ? null : participant.role,
        email: ac.publishEmail === false ? null : participant.email,
        phone: ac.publishPhone === false ? null : participant.phone,
      })
    }
    const [primary, ...additional] = approved

    const aliases = unique([...(ov.aliases ?? []), ...group.originalNames.filter((n) => exactNameKey(n) !== exactNameKey(name))])
    const representativeCount = ov.publishRepresentativeCount === false ? null : group.participants.length

    const base: Organization = {
      id: group.id,
      slug,
      name,
      aliases,
      description: clean(ov.description),
      contactName: primary?.name ?? null,
      contactRole: primary?.role ?? null,
      email: primary?.email ?? null,
      phone: primary?.phone ?? null,
      website: clean(ov.website),
      additionalContacts: additional,
      seekingAssistance: aggregateAnswer(group.participants.map((p) => p.seekingAssistance)),
      providingAssistance: aggregateAnswer(group.participants.map((p) => p.providingAssistance)),
      counties: unique(group.participants.flatMap((p) => p.counties)),
      serviceAreas: [],
      populationsServed: unique(group.participants.flatMap((p) => p.populations)),
      offeredServices: unique(ov.offeredServices ?? []),
      requestedServices: unique(ov.requestedServices ?? []),
      providingDetail: clean(ov.providingDetail),
      seekingDetail: clean(ov.seekingDetail),
      collaborationInterests: ov.collaborationInterests ?? [],
      representativeCount,
      contactPubliclyApproved: approved.length > 0 ? true : null,
      recordStatus,
      source: options.source,
      lastVerifiedAt: ov.lastVerifiedAt ?? null,
    }

    publicOrganizations.push(base)
    privateOrganizations.push({
      ...base,
      participantIds: group.participants.map((p) => p.id),
      representatives: group.participants.map((p) => ({
        excelRow: p.excelRow,
        name: p.name,
        role: p.role,
        email: p.email,
        phone: p.phone,
        contactPubliclyApproved: p.contactPubliclyApproved,
      })),
      originalNames: group.originalNames,
      reviewFlags: group.flags,
    })
  }

  return { publicOrganizations, privateOrganizations, overrideIssues }
}

// ---------------------------------------------------------------------------
// Potential duplicate / alias detection (report only; never auto-merged)
// ---------------------------------------------------------------------------

const GENERIC_EMAIL_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com', 'live.com', 'msn.com', 'me.com'])
const NOISE_WORDS = new Set(['the', 'of', 'and', 'for', 'inc', 'incorporated', 'llc', 'co', 'corp', 'corporation', 'org', 'com', 'net', 'county', 'md', 'maryland', 'dba'])

function significantWords(name: string): string[] {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/\[.*?\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w && !NOISE_WORDS.has(w))
}

function initials(words: string[]): string {
  return words.map((w) => w[0]).join('').toUpperCase()
}

function shortToken(name: string): string | null {
  const stripped = name.replace(/\(.*?\)/g, '').replace(/[^A-Za-z0-9]/g, '')
  return stripped.length >= 2 && stripped.length <= 6 && stripped === stripped.toUpperCase() ? stripped : null
}

export interface DuplicateCandidate {
  names: [string, string]
  reasons: string[]
}

export function findDuplicateCandidates(entries: Array<{ name: string; emailDomains: string[] }>): DuplicateCandidate[] {
  const results: DuplicateCandidate[] = []
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = entries[i]
      const b = entries[j]
      const reasons: string[] = []
      const wa = significantWords(a.name)
      const wb = significantWords(b.name)
      if (wa.length && wb.length) {
        const ja = wa.join(' ')
        const jb = wb.join(' ')
        if (ja === jb) reasons.push('names identical apart from punctuation or suffixes')
        else if (ja.startsWith(jb + ' ') || jb.startsWith(ja + ' ')) reasons.push('one name is a prefix of the other')
        else {
          const setA = new Set(wa)
          const setB = new Set(wb)
          const overlap = [...setA].filter((w) => setB.has(w)).length
          const union = new Set([...setA, ...setB]).size
          if (union > 0 && overlap / union >= 0.6 && overlap >= 2) reasons.push('names share most significant words')
        }
      }
      const ta = shortToken(a.name)
      const tb = shortToken(b.name)
      const acronymMatch = (token: string, words: string[]) => {
        for (let start = 0; start < words.length; start += 1) {
          for (let end = start + 2; end <= Math.min(words.length, start + 6); end += 1) {
            const ini = initials(words.slice(start, end))
            if (ini === token || (ini.length >= 3 && token.startsWith(ini))) return true
          }
        }
        return false
      }
      const rawWords = (name: string) => name.replace(/\(.*?\)/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean)
      if (ta && !tb && acronymMatch(ta, rawWords(b.name))) reasons.push(`"${ta}" may be an acronym of "${b.name}"`)
      if (tb && !ta && acronymMatch(tb, rawWords(a.name))) reasons.push(`"${tb}" may be an acronym of "${a.name}"`)
      const shared = a.emailDomains.filter((d) => b.emailDomains.includes(d) && !GENERIC_EMAIL_DOMAINS.has(d))
      if (shared.length) reasons.push(`shared email domain (${shared.join(', ')})`)
      if (reasons.length) results.push({ names: [a.name, b.name], reasons })
    }
  }
  return results
}

export function emailDomain(email: string | null): string | null {
  const m = email?.toLowerCase().match(/@([a-z0-9.-]+)$/)
  return m ? m[1] : null
}

// ---------------------------------------------------------------------------
// Public dataset assembly and privacy check
// ---------------------------------------------------------------------------

export function buildPublicDataset(organizations: Organization[], meta: Omit<DatasetMeta, 'organizationRecords'>): PublicDataset {
  return {
    meta: { ...meta, organizationRecords: organizations.length },
    organizations: organizations.map((o) => ({ ...o })),
  }
}

/**
 * Verify that no unapproved personal value from the private records appears
 * anywhere in the serialized public dataset. Returns the offending values.
 */
export function findPrivateLeaks(publicJson: string, participants: ParticipantRecord[]): string[] {
  const haystack = publicJson.toLowerCase()
  const leaks: string[] = []
  for (const p of participants) {
    if (p.contactPubliclyApproved === true) continue
    for (const value of [p.name, p.email, p.phone, p.reviewNotes]) {
      if (value && value.length >= 5 && haystack.includes(JSON.stringify(value).slice(1, -1).toLowerCase())) {
        leaks.push(`row ${p.excelRow}: ${value}`)
      }
    }
  }
  return leaks
}
