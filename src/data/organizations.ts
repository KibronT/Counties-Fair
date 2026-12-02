import type { DatasetMeta, Organization, PublicDataset } from '../types/organization.ts'
import { dataConfig } from './config.ts'
import { sampleOrganizations } from './sampleOrganizations.ts'

/**
 * The directory dataset for the current data mode (see config.ts).
 *
 * The imported public dataset is loaded with a glob so the site still builds
 * when the file has not been generated yet (it is git-ignored until the roster
 * is approved for publication). In that case real-preview mode shows an empty
 * directory with a notice instead of failing.
 */
const importedModules = import.meta.glob<PublicDataset | Organization[]>('./imported/organizations.json', {
  eager: true,
  import: 'default',
})
const importedRaw = Object.values(importedModules)[0]

const importedDataset: PublicDataset | null = importedRaw
  ? Array.isArray(importedRaw)
    ? null // legacy empty placeholder; treat as "nothing imported"
    : importedRaw
  : null

export const isDemoMode = dataConfig.mode === 'demo'

export const organizations: Organization[] = isDemoMode
  ? sampleOrganizations
  : dedupeBySlug(importedDataset?.organizations ?? [])

function dedupeBySlug(records: Organization[]): Organization[] {
  const seen = new Set<string>()
  return records.filter((record) => {
    if (seen.has(record.slug)) return false
    seen.add(record.slug)
    return true
  })
}

/** Import metadata (counts computed by the importer). Null in demo mode or before any import. */
export const datasetMeta: DatasetMeta | null = isDemoMode ? null : importedDataset?.meta ?? null

export const hasIllustrativeRecords = organizations.some((o) => o.recordStatus === 'illustrative-demo')

/** True when real-preview mode is active but no roster has been imported yet. */
export const isAwaitingImport = !isDemoMode && organizations.length === 0

/** Whether any organization carries verified support-area (service) categories. Drives the support-area filter. */
export const hasSupportAreaData = organizations.some((o) => o.offeredServices.length > 0 || o.requestedServices.length > 0)

/** Dynamic summary figures for the homepage; never hard-coded. */
export const directoryStats = {
  organizations: organizations.length,
  participantRecords: datasetMeta?.participantRecords ?? null,
  seeking: organizations.filter((o) => o.seekingAssistance === true).length,
  providing: organizations.filter((o) => o.providingAssistance === true).length,
  both: organizations.filter((o) => o.seekingAssistance === true && o.providingAssistance === true).length,
}

export function getOrganizationBySlug(slug: string): Organization | undefined {
  return organizations.find((o) => o.slug === slug)
}

/** Completeness score used to choose featured organizations when none are configured. */
function completeness(o: Organization): number {
  return (
    o.counties.length +
    o.populationsServed.length +
    (o.seekingAssistance === true ? 1 : 0) +
    (o.providingAssistance === true ? 1 : 0) +
    (o.description ? 2 : 0) +
    (o.recordStatus === 'verified' ? 3 : 0)
  )
}

export function getFeaturedOrganizations(count = 3): Organization[] {
  const configured = dataConfig.featuredSlugs[dataConfig.mode]
    .map((slug) => getOrganizationBySlug(slug))
    .filter((o): o is Organization => Boolean(o))
  if (configured.length > 0) return configured.slice(0, count)
  return [...organizations]
    .sort((a, b) => completeness(b) - completeness(a) || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
    .slice(0, count)
}
