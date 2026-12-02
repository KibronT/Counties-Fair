#!/usr/bin/env node
/**
 * Import the cleaned event participant spreadsheet into directory records.
 *
 * Usage:
 *   npm run import:participants -- data-import/participants.csv
 *   npm run import:participants -- data-import/participants.csv --include-private-contacts
 *
 * Input: a CSV (or JSON array of row objects) with the registration-sheet
 * columns: Name, Email, Phone Number, Organization, Role, Seeking Assistance,
 * Providing Assistance, Location, Clients Served.
 *
 * Output:
 *   src/data/imported/organizations.json   public-safe records (no emails/phones
 *                                          unless --include-private-contacts)
 *   data-import/output/organizations.full.json
 *                                          same records WITH contact details, for
 *                                          internal review only (git-ignored)
 *   data-import/output/import-report.txt   warnings and skipped rows
 *
 * Runs directly on Node 22.6+ (TypeScript type stripping); no build step needed.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseCsv, rowsToObjects, normalizeHeader } from '../src/utils/csv.ts'
import { importParticipants, toParticipantRows } from '../src/utils/importParticipants.ts'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const inputArg = args.find((a) => !a.startsWith('--'))
const includePrivateContacts = args.includes('--include-private-contacts')

if (!inputArg) {
  console.error('Usage: npm run import:participants -- <path/to/participants.csv|.json> [--include-private-contacts]')
  process.exit(1)
}

const inputPath = resolve(process.cwd(), inputArg)
const raw = readFileSync(inputPath, 'utf8')

let objects: Record<string, string>[]
if (extname(inputPath).toLowerCase() === '.json') {
  const parsed = JSON.parse(raw) as Record<string, unknown>[]
  objects = parsed.map((obj) => {
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(obj)) out[normalizeHeader(k)] = v == null ? '' : String(v)
    return out
  })
} else {
  objects = rowsToObjects(parseCsv(raw))
}

const rows = toParticipantRows(objects)
const source = `Capital Counties Digital Resource Fair registration sheet (imported ${new Date().toISOString().slice(0, 10)})`

const publicResult = importParticipants(rows, { includePrivateContacts, source })
const fullResult = importParticipants(rows, { includePrivateContacts: true, source })

const publicOut = resolve(projectRoot, 'src/data/imported/organizations.json')
const privateDir = resolve(projectRoot, 'data-import/output')
mkdirSync(privateDir, { recursive: true })

writeFileSync(publicOut, JSON.stringify(publicResult.organizations, null, 2) + '\n')
writeFileSync(resolve(privateDir, 'organizations.full.json'), JSON.stringify(fullResult.organizations, null, 2) + '\n')

const report = [
  `Import run: ${new Date().toISOString()}`,
  `Input: ${inputPath}`,
  `Rows read: ${rows.length}`,
  `Organizations created: ${publicResult.organizations.length}`,
  `Rows skipped (no organization): ${publicResult.skippedRows.length}`,
  `Private contacts included in public output: ${includePrivateContacts ? 'YES' : 'no'}`,
  '',
  'Warnings:',
  ...(publicResult.warnings.length ? publicResult.warnings.map((w) => `  row ${w.rowNumber}: ${w.message}`) : ['  none']),
  '',
].join('\n')
writeFileSync(resolve(privateDir, 'import-report.txt'), report)

console.log(report)
console.log(`Wrote ${publicOut}`)
console.log(`Wrote ${resolve(privateDir, 'organizations.full.json')} (private; git-ignored)`)
