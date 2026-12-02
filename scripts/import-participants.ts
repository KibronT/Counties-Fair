#!/usr/bin/env node
/**
 * Import the event participant roster into directory data.
 *
 * Usage (from the project root):
 *   npm run import:participants
 *   npm run import:participants -- data-import/source/Roster.xlsm
 *   npm run import:participants -- data-import/source/Roster.csv --allow-stat-mismatch
 *
 * Options:
 *   --sheet <name>           worksheet to read (default "Participants")
 *   --overrides <path>       approved corrections (default data-import/overrides.json)
 *   --expected <path>        validation benchmarks (default data-import/expected-source-stats.json)
 *   --allow-stat-mismatch    write output even if source counts differ from the benchmarks
 *
 * Input: the .xlsm/.xlsx workbook (read as spreadsheet data; macros are never
 * executed and the file is never modified) or a CSV export with the same 22
 * columns. By default the first workbook found in data-import/source/ is used.
 *
 * Output:
 *   src/data/imported/organizations.json          PUBLIC dataset used by the website
 *                                                 (organization-level only; git-ignored
 *                                                 until publication is approved)
 *   data-import/output/participants.private.json  every participant row, all columns
 *   data-import/output/organizations.private.json organizations with all representatives
 *   data-import/output/import-report.md           validation, duplicates, review items
 *
 * Everything under data-import/output/ and data-import/source/ is git-ignored.
 * Runs directly on Node 22.6+ (TypeScript type stripping); no build step needed.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'
import { parseCsv } from '../src/utils/csv.ts'
import {
  EXPECTED_HEADERS,
  buildOrganizations,
  buildPublicDataset,
  compareStats,
  computeSourceStats,
  emailDomain,
  findDuplicateCandidates,
  findPrivateLeaks,
  groupParticipants,
  parseParticipants,
  validateHeaders,
} from '../src/utils/rosterImport.ts'
import type { ExpectedStats, Overrides, RawRow, StatComparison } from '../src/utils/rosterImport.ts'
import type { Organization } from '../src/types/organization.ts'
import { COUNTIES, POPULATIONS } from '../src/data/taxonomies.ts'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const VALUE_OPTIONS = ['--sheet', '--overrides', '--expected']

function option(name: string): string | undefined {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}

const inputArg = args.find((a, i) => !a.startsWith('--') && !VALUE_OPTIONS.includes(args[i - 1] ?? ''))
const sheetName = option('--sheet') ?? 'Participants'
const overridesPath = resolve(projectRoot, option('--overrides') ?? 'data-import/overrides.json')
const expectedPath = resolve(projectRoot, option('--expected') ?? 'data-import/expected-source-stats.json')
const allowMismatch = args.includes('--allow-stat-mismatch')

function findDefaultInput(): string | undefined {
  const dir = resolve(projectRoot, 'data-import/source')
  if (!existsSync(dir)) return undefined
  const candidates = readdirSync(dir)
    .filter((f) => /\.(xlsm|xlsx|csv)$/i.test(f) && !f.startsWith('~$'))
    .sort()
  return candidates[0] ? resolve(dir, candidates[0]) : undefined
}

const resolvedInput = inputArg ? resolve(process.cwd(), inputArg) : findDefaultInput()
if (!resolvedInput || !existsSync(resolvedInput)) {
  console.error('No roster file found. Place the workbook in data-import/source/ or pass a path:')
  console.error('  npm run import:participants -- data-import/source/Roster.xlsm')
  process.exit(1)
}
const inputPath: string = resolvedInput

// ---------------------------------------------------------------------------
// Read the source into header + raw rows
// ---------------------------------------------------------------------------

function cellText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'object') {
    if ('richText' in value) return value.richText.map((r) => r.text).join('')
    if ('text' in value) return cellText(value.text as ExcelJS.CellValue)
    if ('result' in value) return cellText(value.result as ExcelJS.CellValue)
    if ('error' in value) return String(value.error)
    return ''
  }
  return String(value)
}

async function readWorkbook(path: string): Promise<{ headers: string[]; rows: RawRow[] }> {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(path)
  const sheet = workbook.getWorksheet(sheetName) ?? workbook.worksheets[0]
  if (!sheet) throw new Error(`Worksheet "${sheetName}" not found and the workbook has no sheets.`)
  if (sheet.name !== sheetName) console.warn(`Worksheet "${sheetName}" not found; using "${sheet.name}".`)

  const headerRow = sheet.getRow(1)
  const headers: string[] = []
  for (let c = 1; c <= Math.max(sheet.columnCount, EXPECTED_HEADERS.length); c += 1) headers.push(cellText(headerRow.getCell(c).value))
  while (headers.length && headers[headers.length - 1].trim() === '') headers.pop()

  const rows: RawRow[] = []
  for (let r = 2; r <= sheet.rowCount; r += 1) {
    const row = sheet.getRow(r)
    const cells: string[] = []
    for (let c = 1; c <= EXPECTED_HEADERS.length; c += 1) cells.push(cellText(row.getCell(c).value))
    if (cells.every((v) => v.trim() === '')) continue
    rows.push({ excelRow: r, cells })
  }
  return { headers, rows }
}

function readCsv(path: string): { headers: string[]; rows: RawRow[] } {
  const parsed = parseCsv(readFileSync(path, 'utf8'))
  const [headers = [], ...body] = parsed
  const rows: RawRow[] = body.map((cells, i) => ({ excelRow: i + 2, cells: cells.slice(0, EXPECTED_HEADERS.length) }))
  return { headers, rows }
}

function readJson<T>(path: string, fallback: T): T {
  if (!existsSync(path)) return fallback
  return JSON.parse(readFileSync(path, 'utf8')) as T
}

// ---------------------------------------------------------------------------
// Report helpers
// ---------------------------------------------------------------------------

const countyLabel = (id: string) => COUNTIES.find((c) => c.id === id)?.label ?? id
const populationLabel = (id: string) => POPULATIONS.find((p) => p.id === id)?.label ?? id

function statusText(org: Pick<Organization, 'seekingAssistance' | 'providingAssistance'>): string {
  if (org.seekingAssistance && org.providingAssistance) return 'Seeking + providing'
  if (org.seekingAssistance) return 'Seeking'
  if (org.providingAssistance) return 'Providing'
  if (org.seekingAssistance === false && org.providingAssistance === false) return 'Neither indicated'
  return 'Not recorded'
}

function statsTable(rows: StatComparison[]): string[] {
  return [
    '| Metric | Expected | Actual | Status |',
    '| --- | ---: | ---: | --- |',
    ...rows.map((r) => `| ${r.metric} | ${r.expected} | ${r.actual} | ${r.ok ? 'OK' : 'MISMATCH'} |`),
  ]
}

const FLAG_PATTERN = /^(Review note|Unexpected value|Organization name|Organization recorded|Same email|Same phone|Unrecognized|Page value)/

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const startedAt = new Date()
  const isCsv = extname(inputPath).toLowerCase() === '.csv'
  const { headers, rows } = isCsv ? readCsv(inputPath) : await readWorkbook(inputPath)

  const headerCheck = validateHeaders(headers)
  if (!headerCheck.ok) {
    console.error('The roster columns do not match the expected layout:')
    for (const p of headerCheck.problems) console.error(`  - ${p}`)
    console.error('Fix the headings (or the importer) before continuing.')
    process.exit(1)
  }

  const overrides = readJson<Overrides>(overridesPath, {})
  const expected = readJson<ExpectedStats>(expectedPath, {})

  const { participants, issues } = parseParticipants(rows, overrides)
  const stats = computeSourceStats(participants)
  const comparison = compareStats(stats, expected)
  const mismatches = comparison.filter((c) => !c.ok)

  const grouping = groupParticipants(participants, overrides)
  const sourceLabel = 'Capital Counties Digital Resource Fair participant roster'
  const built = buildOrganizations(grouping, overrides, { source: sourceLabel })

  // Duplicate / alias candidates across published groups AND unresolved names.
  const domainsOf = (emails: Array<string | null>) => emails.map(emailDomain).filter((d): d is string => Boolean(d))
  const candidateEntries = [
    ...grouping.groups.map((g) => ({ name: g.name, emailDomains: domainsOf(g.participants.map((p) => p.email)) })),
    ...grouping.unresolved
      .filter((p) => p.organizationNameOriginal)
      .map((p) => ({ name: p.organizationNameOriginal as string, emailDomains: domainsOf([p.email]) })),
  ]
  const duplicateCandidates = findDuplicateCandidates(candidateEntries)

  const publicDataset = buildPublicDataset(built.publicOrganizations, {
    importedAt: startedAt.toISOString(),
    source: sourceLabel,
    participantRecords: participants.length,
    unresolvedParticipantRecords: grouping.unresolved.length,
  })
  const publicJson = JSON.stringify(publicDataset, null, 2) + '\n'
  const leaks = findPrivateLeaks(publicJson, participants)
  if (leaks.length) {
    console.error('Refusing to write the public dataset: unapproved personal values detected:')
    for (const l of leaks) console.error(`  - ${l}`)
    process.exit(1)
  }

  // ---------------------------------------------------------------- report
  const report: string[] = []
  report.push('# Roster import report', '', `Run: ${startedAt.toISOString()}`, `Source file: ${basename(inputPath)}${isCsv ? '' : ` (sheet "${sheetName}")`}`, `Overrides: ${basename(overridesPath)}`, '')
  report.push('> PRIVATE. Contains participant names and transcription notes. Do not publish or commit.', '')

  report.push('## Summary', '')
  report.push(`- Participant rows read: **${participants.length}**`)
  report.push(`- Distinct organization names on the roster: **${stats.distinctOrganizationNames}**`)
  report.push(`- Organization profiles published: **${built.publicOrganizations.length}**`)
  report.push(`- Participant rows held back (unresolved organization): **${grouping.unresolved.length}**`)
  report.push(`- Approved merges applied: ${grouping.appliedMerges.length}; pending merges awaiting review: ${grouping.pendingMerges.length}`)
  report.push(`- Public dataset contains personal contact details for: ${built.publicOrganizations.filter((o) => o.contactPubliclyApproved).length} organization(s)`)
  report.push('')

  report.push('## Source-level validation', '')
  if (comparison.length === 0) report.push('No expected statistics file found; skipped.', '')
  else {
    report.push(...statsTable(comparison), '')
    report.push(mismatches.length === 0 ? 'All benchmarks match.' : `**${mismatches.length} benchmark(s) do not match.** Investigate before publishing.`, '')
  }
  report.push('Geography (participant rows):', '', ...Object.entries(stats.geography).map(([id, n]) => `- ${countyLabel(id)}: ${n}`), `- No geography selected: ${stats.noGeography}`, '')
  report.push('Populations (participant rows):', '', ...Object.entries(stats.populations).map(([id, n]) => `- ${populationLabel(id)}: ${n}`), `- No population selected: ${stats.noPopulation}`, '')
  report.push('Source pages:', '', ...Object.entries(stats.pages).map(([page, n]) => `- Page ${page}: ${n}`), '')

  if (issues.length || built.overrideIssues.length) {
    report.push('## Problems to fix', '')
    for (const i of [...issues, ...built.overrideIssues]) report.push(`- ${i}`)
    report.push('')
  }

  report.push('## Unresolved participant records (not published)', '')
  if (grouping.unresolved.length === 0) report.push('None.', '')
  else {
    for (const p of grouping.unresolved) {
      report.push(`- Row ${p.excelRow} (page ${p.page ?? '?'}): organization "${p.organizationNameOriginal ?? ''}", ${p.name ?? 'name missing'}, ${p.role ?? 'role missing'}; seeking=${p.seekingResponse ?? ''} providing=${p.providingResponse ?? ''}`)
      for (const f of p.flags) report.push(`  - ${f}`)
    }
    report.push('', 'Resolve by adding `rows.<excelRow>.organization` in the overrides file, then re-run the import.', '')
  }

  report.push('## Potential duplicate or alias names (review required; nothing merged automatically)', '')
  if (duplicateCandidates.length === 0) report.push('None detected.', '')
  else {
    for (const c of duplicateCandidates) report.push(`- "${c.names[0]}" / "${c.names[1]}" — ${c.reasons.join('; ')}`)
    report.push('', 'Approve a merge by setting `approved: true` on the matching entry under `merges` in the overrides file.', '')
  }
  if (grouping.pendingMerges.length) {
    report.push('Pending merge rules in overrides (approved=false):', '')
    for (const m of grouping.pendingMerges) report.push(`- "${m.into}" ← ${m.from.map((f) => `"${f}"`).join(', ') || '(none listed)'}${m.note ? ` — ${m.note}` : ''}`)
    report.push('')
  }

  const multi = built.privateOrganizations.filter((o) => o.participantIds.length > 1)
  report.push('## Organizations with several participant records', '')
  if (multi.length === 0) report.push('None.', '')
  else {
    for (const o of multi) report.push(`- ${o.name}: ${o.participantIds.length} records (rows ${o.representatives.map((r) => r.excelRow).join(', ')})`)
    report.push('')
  }

  const conflicts = built.privateOrganizations.filter((o) => o.reviewFlags.some((f) => f.startsWith('Representatives gave different answers')))
  report.push('## Conflicting answers within an organization', '')
  if (conflicts.length === 0) report.push('None.', '')
  else {
    for (const o of conflicts) {
      report.push(`- ${o.name}`)
      for (const f of o.reviewFlags.filter((x) => x.startsWith('Representatives'))) report.push(`  - ${f}`)
    }
    report.push('')
  }

  report.push('## Review notes and transcription concerns (from the roster and importer)', '')
  const flagged = participants.filter((p) => p.flags.some((f) => FLAG_PATTERN.test(f)))
  if (flagged.length === 0) report.push('None.', '')
  else {
    for (const p of flagged) {
      report.push(`- Row ${p.excelRow}: "${p.organizationNameOriginal ?? ''}"`)
      for (const f of p.flags.filter((x) => FLAG_PATTERN.test(x))) report.push(`  - ${f}`)
    }
    report.push('')
  }

  report.push('## Rows with no geographic or population selection', '')
  for (const p of participants.filter((x) => x.counties.length === 0)) report.push(`- Row ${p.excelRow}: "${p.organizationNameOriginal ?? ''}" has no geographic category`)
  for (const p of participants.filter((x) => x.populations.length === 0)) report.push(`- Row ${p.excelRow}: "${p.organizationNameOriginal ?? ''}" has no population category`)
  report.push('')

  report.push('## Published organizations', '')
  report.push('| Id | Name | Records | Assistance | Geography | Populations | Status |', '| --- | --- | ---: | --- | --- | --- | --- |')
  for (const o of built.publicOrganizations) {
    report.push(
      `| ${o.id} | ${o.name} | ${o.representativeCount ?? '—'} | ${statusText(o)} | ${o.counties.map(countyLabel).join(', ') || '—'} | ${o.populationsServed.map(populationLabel).join(', ') || '—'} | ${o.recordStatus} |`,
    )
  }
  report.push('')

  report.push('## Privacy check', '')
  report.push(`- Public dataset scanned for unapproved names, emails, phones and review notes: ${leaks.length === 0 ? 'none found' : `${leaks.length} FOUND`}`)
  report.push('- Public fields per organization: id, slug, name, aliases, description, website, assistance status, counties, populations, services (if verified), representative count, record status.')
  report.push('')

  // ---------------------------------------------------------------- write
  const privateDir = resolve(projectRoot, 'data-import/output')
  mkdirSync(privateDir, { recursive: true })
  const reportPath = resolve(privateDir, 'import-report.md')
  writeFileSync(reportPath, report.join('\n'))
  writeFileSync(resolve(privateDir, 'participants.private.json'), JSON.stringify(participants, null, 2) + '\n')
  writeFileSync(resolve(privateDir, 'organizations.private.json'), JSON.stringify(built.privateOrganizations, null, 2) + '\n')

  console.log(`Rows read: ${participants.length}; organizations: ${built.publicOrganizations.length}; unresolved rows: ${grouping.unresolved.length}`)
  if (mismatches.length) {
    console.error(`Source-level validation: ${mismatches.length} benchmark(s) do not match:`)
    for (const m of mismatches) console.error(`  - ${m.metric}: expected ${m.expected}, actual ${m.actual}`)
    if (!allowMismatch) {
      console.error(`Public dataset NOT written. Review ${reportPath}, fix the roster or update data-import/expected-source-stats.json, or re-run with --allow-stat-mismatch.`)
      process.exit(2)
    }
  } else if (comparison.length) {
    console.log('Source-level validation: all benchmarks match.')
  }
  if (built.overrideIssues.length) {
    console.warn('Overrides file problems:')
    for (const i of built.overrideIssues) console.warn(`  - ${i}`)
  }

  const publicOut = resolve(projectRoot, 'src/data/imported/organizations.json')
  mkdirSync(dirname(publicOut), { recursive: true })
  writeFileSync(publicOut, publicJson)
  console.log(`Wrote ${publicOut} (public, organization-level only)`)
  console.log(`Wrote ${reportPath} and private JSON files to data-import/output/ (git-ignored)`)
  console.log(`Duplicate/alias candidates to review: ${duplicateCandidates.length}; see the report.`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
