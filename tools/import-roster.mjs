#!/usr/bin/env node
/**
 * Roster importer. Plain Node.js (18+), no dependencies.
 *
 *   node tools/import-roster.mjs data-private/participants.csv
 *
 * Input: the "Participants" worksheet exported from the roster workbook as CSV
 * (Excel: File > Save As > CSV UTF-8). 22 columns, one row per participant.
 *
 * Output:
 *   data/organizations.js              PUBLIC organization-level data used by the site.
 *                                      Never contains names, emails, phones or review notes.
 *   data-private/participants.private.json   every row, every column (git-ignored)
 *   data-private/import-report.md            validation + review items (git-ignored)
 *
 * Human decisions live in tools/overrides.json; benchmarks in tools/expected-source-stats.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const inputArg = args.find((a) => !a.startsWith('--'))
const allowMismatch = args.includes('--allow-stat-mismatch')
if (!inputArg) {
  console.error('Usage: node tools/import-roster.mjs data-private/participants.csv [--allow-stat-mismatch]')
  process.exit(1)
}
const inputPath = resolve(process.cwd(), inputArg)

// ---------------------------------------------------------------- columns
const HEADERS = ['Page', 'Name', 'Email', 'Phone Number', 'Organization', 'Role', 'Seeking Assistance', 'Providing Assistance',
  'Frederick Co.', 'Montgomery Co.', "Prince George's Co.", 'Throughout MD', 'Other counties / DC / VA',
  'Low Income', 'Disabilities', 'Seniors', 'Youth', 'ESL', 'Veterans', 'Formerly Incarcerated', 'Rural', 'Review Notes']
const COL = Object.fromEntries(HEADERS.map((h, i) => [h, i]))
// Letter codes are interpreted PER COLUMN: "F" under Frederick Co. is a county, "F" under Formerly Incarcerated is a population.
const GEO = [
  ['Frederick Co.', 'F', 'frederick', 'Frederick County'],
  ['Montgomery Co.', 'M', 'montgomery', 'Montgomery County'],
  ["Prince George's Co.", 'P', 'prince-georges', "Prince George's County"],
  ['Throughout MD', 'MD', 'statewide', 'Throughout Maryland'],
  ['Other counties / DC / VA', 'O', 'other', 'Other counties / DC / VA'],
]
const POP = [
  ['Low Income', 'L', 'low-income', 'Low-income residents'],
  ['Disabilities', 'D', 'disabilities', 'People with disabilities'],
  ['Seniors', 'S', 'older-adults', 'Older adults'],
  ['Youth', 'Y', 'youth', 'Youth'],
  ['ESL', 'E', 'english-learners', 'English-language learners'],
  ['Veterans', 'V', 'veterans', 'Veterans'],
  ['Formerly Incarcerated', 'F', 'formerly-incarcerated', 'Formerly incarcerated individuals'],
  ['Rural', 'R', 'rural', 'Rural communities'],
]
const label = (list, id) => list.find((x) => x[2] === id)?.[3] ?? id

// ---------------------------------------------------------------- csv
function parseCsv(text) {
  const rows = []
  let row = [], field = '', q = false
  const s = text.replace(/^﻿/, '')
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { field += '"'; i++ } else q = false } else field += ch; continue }
    if (ch === '"') q = true
    else if (ch === ',') { row.push(field); field = '' }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(field); rows.push(row); row = []; field = '' }
    else field += ch
  }
  if (field.length || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}
const normHeader = (h) => h.replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(/\.$/, '').trim().toLowerCase()
const clean = (v) => { const t = (v ?? '').replace(/\s+/g, ' ').trim(); return t === '' ? null : t }
const yesNo = (v) => { if (v == null) return null; const t = v.trim().toLowerCase(); if (['yes', 'y', 'true', 'x'].includes(t)) return true; if (['no', 'n', 'false'].includes(t)) return false; return null }
const slugify = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const nameKey = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase()
const readJson = (p, fb) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : fb)

// ---------------------------------------------------------------- read + validate headers
const table = parseCsv(readFileSync(inputPath, 'utf8'))
const [headerRow, ...body] = table
const problems = []
HEADERS.forEach((h, i) => { if (headerRow[i] === undefined) problems.push(`Column ${i + 1} ("${h}") is missing.`); else if (normHeader(headerRow[i]) !== normHeader(h)) problems.push(`Column ${i + 1}: expected "${h}", found "${headerRow[i]}".`) })
if (problems.length) { console.error('The CSV columns do not match the expected layout:'); problems.forEach((p) => console.error('  - ' + p)); process.exit(1) }

const overrides = readJson(resolve(root, 'tools/overrides.json'), {})
const expected = readJson(resolve(root, 'tools/expected-source-stats.json'), {})

// ---------------------------------------------------------------- participants (private)
const PLACEHOLDER = /^(n\/?a|none|null|unknown|tbd|-+|\?+)$/i
const participants = []
body.forEach((cells, i) => {
  const excelRow = i + 2
  const get = (h) => clean(cells[COL[h]])
  const flags = []
  const sourceValues = Object.fromEntries(HEADERS.map((h) => [h, (cells[COL[h]] ?? '').trim()]))
  const orgOriginal = get('Organization')
  const ro = overrides.rows?.[String(excelRow)]
  let orgResolved = clean(ro?.organization) ?? orgOriginal
  if (!orgOriginal) flags.push('No organization name on the roster.')
  else if (PLACEHOLDER.test(orgOriginal)) flags.push(`Organization recorded as "${orgOriginal}" (placeholder). Needs manual resolution.`)
  else if (/\[.*\]|\btext cut\b|\bcut\s*off\b/i.test(orgOriginal)) flags.push(`Organization name appears incomplete ("${orgOriginal}"). Needs manual resolution.`)
  if (!orgResolved || PLACEHOLDER.test(orgResolved) || /\[.*\]/.test(orgResolved)) orgResolved = null
  if (ro?.organization) flags.push(`Organization name corrected via overrides to "${ro.organization}".`)
  if (ro?.note) flags.push(`Override note: ${ro.note}`)

  const seekingResponse = get('Seeking Assistance'), providingResponse = get('Providing Assistance')
  const seeking = yesNo(seekingResponse), providing = yesNo(providingResponse)
  if (seekingResponse && seeking === null) flags.push(`Unrecognized Seeking Assistance value "${seekingResponse}".`)
  if (providingResponse && providing === null) flags.push(`Unrecognized Providing Assistance value "${providingResponse}".`)
  const decode = (list) => list.flatMap(([h, code, id]) => { const raw = get(h); if (raw === null) return []; if (raw.toUpperCase() === code) return [id]; flags.push(`Unexpected value "${raw}" in column "${h}" (expected "${code}" or blank); not interpreted.`); return [] })
  const counties = decode(GEO), populations = decode(POP)
  if (!counties.length) flags.push('No geographic category selected.')
  if (!populations.length) flags.push('No population category selected.')
  const reviewNotes = get('Review Notes')
  if (reviewNotes) flags.push(`Review note: ${reviewNotes}`)
  const pageRaw = get('Page'); const page = pageRaw === null ? null : Number.parseInt(pageRaw, 10)
  participants.push({ id: `row-${excelRow}`, excelRow, page: Number.isNaN(page) ? null : page, name: get('Name'), email: get('Email'), phone: get('Phone Number'), role: get('Role'),
    organizationNameOriginal: orgOriginal, organizationNameResolved: orgResolved, organizationId: null, seekingResponse, providingResponse,
    seekingAssistance: seeking, providingAssistance: providing, counties, populations, reviewNotes, sourceValues, flags })
})
// duplicate people (same email / phone)
for (const key of ['email', 'phone']) {
  const map = new Map()
  for (const p of participants) { const v = key === 'phone' ? p.phone?.replace(/\D/g, '') : p.email?.toLowerCase(); if (v && v.length >= 5) map.set(v, [...(map.get(v) ?? []), p.excelRow]) }
  for (const rows of map.values()) if (rows.length > 1) for (const r of rows) participants.find((p) => p.excelRow === r).flags.push(`Same ${key} appears on rows ${rows.join(', ')}; possible duplicate contact.`)
}

// ---------------------------------------------------------------- source stats
const stats = { participantRows: participants.length, distinctOrganizationNames: new Set(participants.map((p) => p.organizationNameOriginal).filter(Boolean)).size,
  seeking: 0, providing: 0, both: 0, seekingOnly: 0, providingOnly: 0, neither: 0, geography: Object.fromEntries(GEO.map((g) => [g[2], 0])), noGeography: 0,
  populations: Object.fromEntries(POP.map((p) => [p[2], 0])), noPopulation: 0, pages: {} }
for (const p of participants) {
  if (p.seekingAssistance) stats.seeking++
  if (p.providingAssistance) stats.providing++
  if (p.seekingAssistance && p.providingAssistance) stats.both++
  else if (p.seekingAssistance) stats.seekingOnly++
  else if (p.providingAssistance) stats.providingOnly++
  else if (p.seekingAssistance === false && p.providingAssistance === false) stats.neither++
  p.counties.forEach((c) => stats.geography[c]++); p.populations.forEach((c) => stats.populations[c]++)
  if (!p.counties.length) stats.noGeography++; if (!p.populations.length) stats.noPopulation++
  const k = p.page ?? 'unknown'; stats.pages[k] = (stats.pages[k] ?? 0) + 1
}
const comparison = []
for (const [k, v] of Object.entries(expected)) {
  if (k.startsWith('_')) continue
  if (typeof v === 'number') comparison.push({ metric: k, expected: v, actual: stats[k], ok: v === stats[k] })
  else for (const [id, n] of Object.entries(v)) comparison.push({ metric: `${k}.${id}`, expected: n, actual: stats[k]?.[id] ?? 0, ok: n === (stats[k]?.[id] ?? 0) })
}
const mismatches = comparison.filter((c) => !c.ok)

// ---------------------------------------------------------------- grouping
const approvedMerges = (overrides.merges ?? []).filter((m) => m.approved), pendingMerges = (overrides.merges ?? []).filter((m) => !m.approved)
const canonical = new Map()
for (const m of approvedMerges) { canonical.set(nameKey(m.into), m.into); for (const f of m.from) canonical.set(nameKey(f), m.into) }
const groups = new Map(), unresolved = []
for (const p of participants) {
  if (!p.organizationNameResolved) { unresolved.push(p); continue }
  const name = canonical.get(nameKey(p.organizationNameResolved)) ?? p.organizationNameResolved
  const key = nameKey(name)
  if (!groups.has(key)) groups.set(key, { name, id: `org-${slugify(name)}`, participants: [], originalNames: [], flags: [] })
  const g = groups.get(key); g.participants.push(p); p.organizationId = g.id
  if (p.organizationNameOriginal && !g.originalNames.includes(p.organizationNameOriginal)) g.originalNames.push(p.organizationNameOriginal)
}
const agg = (vals) => (vals.some((v) => v === true) ? true : vals.some((v) => v === false) ? false : null)
const uniq = (a) => [...new Set(a)]
const takenSlugs = new Set(), overrideIssues = []
for (const id of Object.keys(overrides.organizations ?? {})) if (![...groups.values()].some((g) => g.id === id)) overrideIssues.push(`overrides.organizations["${id}"] does not match any imported organization id.`)
const sorted = [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
for (const g of sorted) { const s = overrides.organizations?.[g.id]?.slug; if (s) takenSlugs.add(s) }
const organizations = sorted.map((g) => {
  const ov = overrides.organizations?.[g.id] ?? {}
  const name = clean(ov.name) ?? g.name
  let slug = ov.slug ?? slugify(name); if (!ov.slug) { let n = 2; const base = slug; while (takenSlugs.has(slug)) slug = `${base}-${n++}` } takenSlugs.add(slug)
  const seekingAnswers = new Set(g.participants.map((p) => p.seekingAssistance)), providingAnswers = new Set(g.participants.map((p) => p.providingAssistance))
  if (seekingAnswers.has(true) && seekingAnswers.has(false)) g.flags.push('Representatives gave different answers for Seeking Assistance; listed as seeking because at least one answered Yes.')
  if (providingAnswers.has(true) && providingAnswers.has(false)) g.flags.push('Representatives gave different answers for Providing Assistance; listed as providing because at least one answered Yes.')
  return { id: g.id, slug, name, aliases: uniq([...(ov.aliases ?? []), ...g.originalNames.filter((n) => nameKey(n) !== nameKey(name))]),
    description: clean(ov.description), website: clean(ov.website),
    seekingAssistance: agg(g.participants.map((p) => p.seekingAssistance)), providingAssistance: agg(g.participants.map((p) => p.providingAssistance)),
    counties: uniq(g.participants.flatMap((p) => p.counties)), populationsServed: uniq(g.participants.flatMap((p) => p.populations)),
    representativeCount: g.participants.length, recordStatus: ov.verified ? 'verified' : 'imported-unverified', lastVerifiedAt: ov.lastVerifiedAt ?? null }
})

// ---------------------------------------------------------------- duplicate candidates (report only)
const NOISE = new Set(['the', 'of', 'and', 'for', 'inc', 'incorporated', 'llc', 'co', 'corp', 'corporation', 'org', 'com', 'net', 'county', 'md', 'maryland', 'dba'])
const GENERIC = new Set(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com', 'live.com', 'msn.com', 'me.com'])
const words = (n) => n.toLowerCase().replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w && !NOISE.has(w))
const rawWords = (n) => n.replace(/\(.*?\)/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean)
const shortToken = (n) => { const t = n.replace(/\(.*?\)/g, '').replace(/[^A-Za-z0-9]/g, ''); return t.length >= 2 && t.length <= 6 && t === t.toUpperCase() ? t : null }
const acronymMatch = (token, ws) => { for (let s = 0; s < ws.length; s++) for (let e = s + 2; e <= Math.min(ws.length, s + 6); e++) { const ini = ws.slice(s, e).map((w) => w[0]).join('').toUpperCase(); if (ini === token || (ini.length >= 3 && token.startsWith(ini))) return true } return false }
const domain = (e) => e?.toLowerCase().match(/@([a-z0-9.-]+)$/)?.[1]
const entries = [...sorted.map((g) => ({ name: g.name, domains: g.participants.map((p) => domain(p.email)).filter(Boolean) })),
  ...unresolved.filter((p) => p.organizationNameOriginal).map((p) => ({ name: p.organizationNameOriginal, domains: [domain(p.email)].filter(Boolean) }))]
const candidates = []
for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
  const a = entries[i], b = entries[j], reasons = [], wa = words(a.name), wb = words(b.name)
  if (wa.length && wb.length) { const ja = wa.join(' '), jb = wb.join(' ')
    if (ja === jb) reasons.push('names identical apart from punctuation or suffixes')
    else if (ja.startsWith(jb + ' ') || jb.startsWith(ja + ' ')) reasons.push('one name is a prefix of the other')
    else { const sa = new Set(wa), sb = new Set(wb), ov = [...sa].filter((w) => sb.has(w)).length, un = new Set([...sa, ...sb]).size; if (ov >= 2 && ov / un >= 0.6) reasons.push('names share most significant words') } }
  const ta = shortToken(a.name), tb = shortToken(b.name)
  if (ta && !tb && acronymMatch(ta, rawWords(b.name))) reasons.push(`"${ta}" may be an acronym of "${b.name}"`)
  if (tb && !ta && acronymMatch(tb, rawWords(a.name))) reasons.push(`"${tb}" may be an acronym of "${a.name}"`)
  const shared = a.domains.filter((d) => b.domains.includes(d) && !GENERIC.has(d)); if (shared.length) reasons.push(`shared email domain (${uniq(shared).join(', ')})`)
  if (reasons.length) candidates.push({ names: [a.name, b.name], reasons })
}

// ---------------------------------------------------------------- public output + privacy check
const meta = { importedAt: new Date().toISOString().slice(0, 10), source: 'Capital Counties Digital Resource Fair participant roster', participantRecords: participants.length, organizationRecords: organizations.length, unresolvedParticipantRecords: unresolved.length }
const publicJson = JSON.stringify({ meta, organizations }, null, 2)
const hay = publicJson.toLowerCase(), leaks = []
for (const p of participants) for (const v of [p.name, p.email, p.phone, p.reviewNotes]) if (v && v.length >= 5 && hay.includes(JSON.stringify(v).slice(1, -1).toLowerCase())) leaks.push(`row ${p.excelRow}: ${v}`)
if (leaks.length) { console.error('Refusing to write public data: personal values detected:'); leaks.forEach((l) => console.error('  - ' + l)); process.exit(1) }

// ---------------------------------------------------------------- report (private)
const statusText = (o) => (o.seekingAssistance && o.providingAssistance ? 'Seeking + providing' : o.seekingAssistance ? 'Seeking' : o.providingAssistance ? 'Providing' : o.seekingAssistance === false && o.providingAssistance === false ? 'Neither indicated' : 'Not recorded')
const R = []
R.push('# Roster import report', '', `Run: ${new Date().toISOString()}`, `Source file: ${basename(inputPath)}`, '', '> PRIVATE. Contains participant names and transcription notes. Do not publish or commit.', '')
R.push('## Summary', '', `- Participant rows read: **${participants.length}**`, `- Distinct organization names on the roster: **${stats.distinctOrganizationNames}**`, `- Organization profiles published: **${organizations.length}**`, `- Participant rows held back (unresolved organization): **${unresolved.length}**`, `- Approved merges applied: ${approvedMerges.length}; pending merges awaiting review: ${pendingMerges.length}`, '')
R.push('## Source-level validation', '', '| Metric | Expected | Actual | Status |', '| --- | ---: | ---: | --- |', ...comparison.map((c) => `| ${c.metric} | ${c.expected} | ${c.actual} | ${c.ok ? 'OK' : 'MISMATCH'} |`), '', mismatches.length ? `**${mismatches.length} benchmark(s) do not match.**` : 'All benchmarks match.', '')
if (overrideIssues.length) R.push('## Problems to fix', '', ...overrideIssues.map((i) => `- ${i}`), '')
R.push('## Unresolved participant records (not published)', '')
if (!unresolved.length) R.push('None.', '')
else { for (const p of unresolved) { R.push(`- Row ${p.excelRow} (page ${p.page ?? '?'}): organization "${p.organizationNameOriginal ?? ''}", ${p.name ?? 'name missing'}, ${p.role ?? 'role missing'}; seeking=${p.seekingResponse ?? ''} providing=${p.providingResponse ?? ''}`); p.flags.forEach((f) => R.push(`  - ${f}`)) } R.push('', 'Resolve by adding `rows.<excelRow>.organization` in tools/overrides.json, then re-run.', '') }
R.push('## Potential duplicate or alias names (review required; nothing merged automatically)', '')
if (!candidates.length) R.push('None detected.', '')
else { candidates.forEach((c) => R.push(`- "${c.names[0]}" / "${c.names[1]}" — ${c.reasons.join('; ')}`)); R.push('', 'Approve a merge by setting `approved: true` on the matching entry under `merges` in tools/overrides.json.', '') }
if (pendingMerges.length) { R.push('Pending merge rules (approved=false):', ''); pendingMerges.forEach((m) => R.push(`- "${m.into}" ← ${m.from.map((f) => `"${f}"`).join(', ') || '(none listed)'}${m.note ? ` — ${m.note}` : ''}`)); R.push('') }
R.push('## Organizations with several participant records', '', ...(sorted.filter((g) => g.participants.length > 1).map((g) => `- ${g.name}: ${g.participants.length} records (rows ${g.participants.map((p) => p.excelRow).join(', ')})`) || ['None.']), '')
R.push('## Conflicting answers within an organization', '', ...(sorted.filter((g) => g.flags.length).flatMap((g) => [`- ${g.name}`, ...g.flags.map((f) => `  - ${f}`)]) || ['None.']), '')
const FLAG = /^(Review note|Unexpected value|Organization name|Organization recorded|Same email|Same phone|Unrecognized)/
R.push('## Review notes and transcription concerns', '', ...participants.filter((p) => p.flags.some((f) => FLAG.test(f))).flatMap((p) => [`- Row ${p.excelRow}: "${p.organizationNameOriginal ?? ''}"`, ...p.flags.filter((f) => FLAG.test(f)).map((f) => `  - ${f}`)]), '')
R.push('## Rows with no geographic or population selection', '', ...participants.filter((p) => !p.counties.length).map((p) => `- Row ${p.excelRow}: "${p.organizationNameOriginal ?? ''}" has no geographic category`), ...participants.filter((p) => !p.populations.length).map((p) => `- Row ${p.excelRow}: "${p.organizationNameOriginal ?? ''}" has no population category`), '')
R.push('## Published organizations', '', '| Id | Name | Records | Assistance | Geography | Populations | Status |', '| --- | --- | ---: | --- | --- | --- | --- |', ...organizations.map((o) => `| ${o.id} | ${o.name} | ${o.representativeCount} | ${statusText(o)} | ${o.counties.map((c) => label(GEO, c)).join(', ') || '—'} | ${o.populationsServed.map((c) => label(POP, c)).join(', ') || '—'} | ${o.recordStatus} |`), '')
R.push('## Privacy check', '', '- Public data scanned for names, emails, phones and review notes: none found.', '- Public fields per organization: id, slug, name, aliases, description, website, assistance status, counties, populations, representative count, record status, last verified date.', '')

// ---------------------------------------------------------------- write
const privateDir = resolve(root, 'data-private'); mkdirSync(privateDir, { recursive: true })
writeFileSync(resolve(privateDir, 'import-report.md'), R.join('\n'))
writeFileSync(resolve(privateDir, 'participants.private.json'), JSON.stringify(participants, null, 2) + '\n')
console.log(`Rows read: ${participants.length}; organizations: ${organizations.length}; unresolved rows: ${unresolved.length}`)
if (mismatches.length) {
  console.error(`Source-level validation: ${mismatches.length} benchmark(s) do not match:`); mismatches.forEach((m) => console.error(`  - ${m.metric}: expected ${m.expected}, actual ${m.actual}`))
  if (!allowMismatch) { console.error('Public data NOT written. See data-private/import-report.md, fix the CSV or update tools/expected-source-stats.json, or re-run with --allow-stat-mismatch.'); process.exit(2) }
} else if (comparison.length) console.log('Source-level validation: all benchmarks match.')
if (overrideIssues.length) { console.warn('Overrides problems:'); overrideIssues.forEach((i) => console.warn('  - ' + i)) }
mkdirSync(resolve(root, 'data'), { recursive: true })
writeFileSync(resolve(root, 'data/organizations.js'), `// Generated by tools/import-roster.mjs on ${meta.importedAt}. Do not edit by hand; edit tools/overrides.json and re-run.\n// Organization-level public data only. Contains no names, emails, phone numbers or review notes.\nwindow.CCDRN_DATA = ${publicJson};\n`)
console.log('Wrote data/organizations.js (public) and data-private/import-report.md (private).')
console.log(`Duplicate/alias candidates to review: ${candidates.length}; see the report.`)
