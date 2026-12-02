/**
 * Unit tests for the roster import logic. Uses FICTIONAL rows only.
 * Run with: npm test
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  EXPECTED_HEADERS,
  buildOrganizations,
  buildPublicDataset,
  compareStats,
  computeSourceStats,
  findDuplicateCandidates,
  findPrivateLeaks,
  groupParticipants,
  parseParticipants,
  parseYesNo,
  validateHeaders,
} from '../src/utils/rosterImport.ts'
import type { Overrides, RawRow } from '../src/utils/rosterImport.ts'

/** Build a row from a sparse object keyed by header. */
function row(excelRow: number, values: Partial<Record<(typeof EXPECTED_HEADERS)[number], string>>): RawRow {
  return { excelRow, cells: EXPECTED_HEADERS.map((h) => values[h] ?? '') }
}

const FIXTURE: RawRow[] = [
  row(2, { Page: '1', Name: 'Test Person One', Email: 'one@example.org', 'Phone Number': '555-010-0001', Organization: 'Example Alliance', Role: 'Director', 'Seeking Assistance': 'Yes', 'Providing Assistance': 'No', 'Montgomery Co.': 'M', 'Low Income': 'L', 'Formerly Incarcerated': 'F' }),
  row(3, { Page: '1', Name: 'Test Person Two', Email: 'two@example.org', 'Phone Number': '555-010-0002', Organization: 'Example Alliance', Role: 'Coach', 'Seeking Assistance': 'No', 'Providing Assistance': 'Yes', 'Frederick Co.': 'F', Seniors: 'S' }),
  row(4, { Page: '1', Name: 'Test Person Three', Email: 'three@example.org', 'Phone Number': '555-010-0003', Organization: 'Example Alliance, Inc.', Role: 'Lead', 'Seeking Assistance': 'Yes', 'Providing Assistance': 'Yes', 'Throughout MD': 'MD', Youth: 'Y' }),
  row(5, { Page: '2', Name: 'Test Person Four', Email: 'four@example.org', 'Phone Number': '555-010-0004', Organization: 'N/a', Role: 'Volunteer', 'Seeking Assistance': 'Yes', 'Providing Assistance': 'Yes', "Prince George's Co.": 'P', Veterans: 'V' }),
  row(6, { Page: '2', Name: 'Test Person Five', Email: 'five@example.org', 'Phone Number': '555-010-0005', Organization: 'Quiet Collective', Role: 'Member', 'Seeking Assistance': 'No', 'Providing Assistance': 'No', 'Review Notes': 'Verify spelling' }),
  row(7, { Page: '2', Name: 'Test Person Six', Email: 'six@example.org', 'Phone Number': '555-010-0006', Organization: 'Odd Values Org', Role: 'Staff', 'Seeking Assistance': 'Maybe', 'Providing Assistance': 'Yes', 'Montgomery Co.': 'X', Rural: 'R' }),
  row(8, { Page: '3', Name: 'Test Person Seven', Email: 'seven@example.org', 'Phone Number': '555-010-0007', Organization: 'Partial Name and [text cut]', Role: 'Staff', 'Seeking Assistance': 'Yes', 'Providing Assistance': 'No', 'Montgomery Co.': 'M', Disabilities: 'D' }),
]

describe('headers', () => {
  it('accepts the expected layout with curly apostrophes and trailing periods', () => {
    const headers = [...EXPECTED_HEADERS].map((h) => h.replace("'", '’'))
    assert.equal(validateHeaders(headers).ok, true)
  })
  it('reports a renamed or missing column', () => {
    const headers: string[] = [...EXPECTED_HEADERS]
    headers[4] = 'Agency'
    const result = validateHeaders(headers.slice(0, 21))
    assert.equal(result.ok, false)
    assert.ok(result.problems.some((p) => p.includes('expected "Organization"')))
    assert.ok(result.problems.some((p) => p.includes('"Review Notes"')))
  })
})

describe('yes/no parsing', () => {
  it('maps common spellings and leaves unknowns null', () => {
    assert.equal(parseYesNo('Yes'), true)
    assert.equal(parseYesNo(' no '), false)
    assert.equal(parseYesNo('Maybe'), null)
    assert.equal(parseYesNo(null), null)
  })
})

describe('participant parsing', () => {
  const { participants } = parseParticipants(FIXTURE)

  it('reads every non-empty row and preserves all 22 source values', () => {
    assert.equal(participants.length, 7)
    assert.equal(Object.keys(participants[0].sourceValues).length, 22)
    assert.equal(participants[0].sourceValues['Phone Number'], '555-010-0001')
  })

  it('decodes letter codes per column ("F" means Frederick in one column and formerly incarcerated in another)', () => {
    assert.deepEqual(participants[0].counties, ['montgomery'])
    assert.deepEqual(participants[0].populations, ['low-income', 'formerly-incarcerated'])
    assert.deepEqual(participants[1].counties, ['frederick'])
    assert.deepEqual(participants[2].counties, ['statewide'])
  })

  it('flags unexpected codes and responses instead of interpreting them', () => {
    const odd = participants.find((p) => p.excelRow === 7)!
    assert.deepEqual(odd.counties, [])
    assert.equal(odd.seekingAssistance, null)
    assert.ok(odd.flags.some((f) => f.startsWith('Unexpected value "X"')))
    assert.ok(odd.flags.some((f) => f.startsWith('Unrecognized Seeking Assistance')))
  })

  it('marks placeholder and incomplete organization names as unresolved and keeps review notes', () => {
    assert.equal(participants.find((p) => p.excelRow === 5)!.organizationNameResolved, null)
    assert.equal(participants.find((p) => p.excelRow === 8)!.organizationNameResolved, null)
    assert.equal(participants.find((p) => p.excelRow === 6)!.reviewNotes, 'Verify spelling')
  })

  it('applies a row-level organization correction from overrides', () => {
    const fixed = parseParticipants(FIXTURE, { rows: { '8': { organization: 'Partial Name and Services' } } }).participants
    assert.equal(fixed.find((p) => p.excelRow === 8)!.organizationNameResolved, 'Partial Name and Services')
  })
})

describe('source statistics', () => {
  const { participants } = parseParticipants(FIXTURE)
  const stats = computeSourceStats(participants)

  it('counts rows, distinct names, responses, geography, populations and pages before grouping', () => {
    assert.equal(stats.participantRows, 7)
    assert.equal(stats.distinctOrganizationNames, 6) // "Example Alliance" twice counts once; "N/a" counts
    assert.equal(stats.seeking, 4)
    assert.equal(stats.providing, 4)
    assert.equal(stats.both, 2)
    assert.equal(stats.seekingOnly, 2)
    assert.equal(stats.providingOnly, 2)
    assert.equal(stats.neither, 1)
    assert.equal(stats.geography.montgomery, 2)
    assert.equal(stats.noGeography, 2)
    assert.equal(stats.populations['formerly-incarcerated'], 1)
    assert.equal(stats.noPopulation, 1)
    assert.deepEqual(stats.pages, { '1': 3, '2': 3, '3': 1 })
  })

  it('reports mismatches against expected benchmarks', () => {
    const comparison = compareStats(stats, { participantRows: 7, seeking: 5, geography: { frederick: 1 } })
    assert.deepEqual(
      comparison.map((c) => [c.metric, c.ok]),
      [
        ['participantRows', true],
        ['seeking', false],
        ['geography.frederick', true],
      ],
    )
  })
})

describe('grouping and public output', () => {
  it('groups identical names only, aggregates answers, and holds back unresolved rows', () => {
    const { participants } = parseParticipants(FIXTURE)
    const grouping = groupParticipants(participants)
    const names = grouping.groups.map((g) => g.name)
    assert.deepEqual(names, ['Example Alliance', 'Example Alliance, Inc.', 'Odd Values Org', 'Quiet Collective'])
    assert.equal(grouping.unresolved.length, 2)

    const built = buildOrganizations(grouping, {}, { source: 'test' })
    const alliance = built.publicOrganizations.find((o) => o.id === 'org-example-alliance')!
    assert.equal(alliance.seekingAssistance, true)
    assert.equal(alliance.providingAssistance, true)
    assert.deepEqual(alliance.counties.sort(), ['frederick', 'montgomery'])
    assert.equal(alliance.representativeCount, 2)
    assert.equal(alliance.contactName, null)
    assert.equal(alliance.email, null)
    assert.equal(alliance.contactPubliclyApproved, null)

    const quiet = built.publicOrganizations.find((o) => o.id === 'org-quiet-collective')!
    assert.equal(quiet.seekingAssistance, false)
    assert.equal(quiet.providingAssistance, false)
    assert.ok(grouping.groups.find((g) => g.id === 'org-example-alliance')!.flags.some((f) => f.includes('different answers')))
  })

  it('applies only approved merges and keeps original spellings as aliases', () => {
    const overrides: Overrides = {
      merges: [
        { into: 'Example Alliance', from: ['Example Alliance, Inc.'], approved: true },
        { into: 'Quiet Collective', from: ['Odd Values Org'], approved: false },
      ],
    }
    const { participants } = parseParticipants(FIXTURE, overrides)
    const grouping = groupParticipants(participants, overrides)
    assert.equal(grouping.appliedMerges.length, 1)
    assert.equal(grouping.pendingMerges.length, 1)
    const built = buildOrganizations(grouping, overrides, { source: 'test' })
    const alliance = built.publicOrganizations.find((o) => o.id === 'org-example-alliance')!
    assert.equal(alliance.representativeCount, 3)
    assert.deepEqual(alliance.aliases, ['Example Alliance, Inc.'])
    assert.ok(built.publicOrganizations.some((o) => o.id === 'org-odd-values-org'))
  })

  it('publishes contact details only for approved rows and keeps ids stable when a name is corrected', () => {
    const overrides: Overrides = {
      organizations: {
        'org-example-alliance': {
          name: 'Example Alliance of Maryland',
          approvedContacts: [{ excelRow: 2, publishPhone: false }],
          recordStatus: 'verified',
          lastVerifiedAt: '2026-12-01',
        },
      },
    }
    const { participants } = parseParticipants(FIXTURE, overrides)
    const built = buildOrganizations(groupParticipants(participants, overrides), overrides, { source: 'test' })
    const alliance = built.publicOrganizations.find((o) => o.id === 'org-example-alliance')!
    assert.equal(alliance.name, 'Example Alliance of Maryland')
    assert.equal(alliance.slug, 'example-alliance-of-maryland')
    assert.equal(alliance.contactPubliclyApproved, true)
    assert.equal(alliance.contactName, 'Test Person One')
    assert.equal(alliance.email, 'one@example.org')
    assert.equal(alliance.phone, null)
    assert.equal(alliance.recordStatus, 'verified')
    assert.equal(alliance.additionalContacts.length, 0)

    const json = JSON.stringify(buildPublicDataset(built.publicOrganizations, { importedAt: 'now', source: 'test', participantRecords: 7, unresolvedParticipantRecords: 2 }))
    assert.deepEqual(findPrivateLeaks(json, participants), [])
    assert.ok(!json.includes('two@example.org'))
  })

  it('rejects disallowed statuses and unknown ids in overrides', () => {
    const overrides: Overrides = {
      organizations: {
        'org-example-alliance': { recordStatus: 'illustrative-demo' },
        'org-does-not-exist': { description: 'x' },
      },
    }
    const { participants } = parseParticipants(FIXTURE, overrides)
    const built = buildOrganizations(groupParticipants(participants, overrides), overrides, { source: 'test' })
    assert.equal(built.publicOrganizations.find((o) => o.id === 'org-example-alliance')!.recordStatus, 'imported-unverified')
    assert.equal(built.overrideIssues.length, 2)
  })

  it('detects potential duplicates by suffix, prefix, acronym and shared email domain without merging', () => {
    const candidates = findDuplicateCandidates([
      { name: 'Example Alliance', emailDomains: ['example-alliance.org'] },
      { name: 'Example Alliance, Inc.', emailDomains: ['example-alliance.org'] },
      { name: 'C2C', emailDomains: [] },
      { name: 'Classroom 2 Community', emailDomains: [] },
      { name: 'Riverside Literacy Council', emailDomains: [] },
      { name: 'Literacy Council of Riverside County', emailDomains: [] },
      { name: 'Unrelated Group', emailDomains: ['gmail.com'] },
      { name: 'Another Group', emailDomains: ['gmail.com'] },
    ])
    const pairs = candidates.map((c) => c.names.join(' | '))
    assert.ok(pairs.includes('Example Alliance | Example Alliance, Inc.'))
    assert.ok(pairs.includes('C2C | Classroom 2 Community'))
    assert.ok(pairs.includes('Riverside Literacy Council | Literacy Council of Riverside County'))
    assert.ok(!pairs.some((p) => p.includes('Unrelated Group')))
  })
})
