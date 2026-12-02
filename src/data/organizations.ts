import type { Organization } from '../types/organization.ts'
import { dataConfig } from './config.ts'
import { sampleOrganizations } from './sampleOrganizations.ts'
import importedRecords from './imported/organizations.json'

/**
 * The combined directory dataset.
 *
 * Imported (real) records are listed first. Illustrative sample records are
 * appended when `dataConfig.includeIllustrativeData` is true. Duplicate slugs
 * are resolved in favor of the first occurrence so a real record always wins
 * over a sample record with the same slug.
 */
const importedOrganizations = importedRecords as Organization[]

function dedupeBySlug(records: Organization[]): Organization[] {
  const seen = new Set<string>()
  return records.filter((record) => {
    if (seen.has(record.slug)) return false
    seen.add(record.slug)
    return true
  })
}

export const organizations: Organization[] = dedupeBySlug([
  ...importedOrganizations,
  ...(dataConfig.includeIllustrativeData ? sampleOrganizations : []),
])

export const hasIllustrativeRecords = organizations.some((o) => o.recordStatus === 'illustrative-demo')

export function getOrganizationBySlug(slug: string): Organization | undefined {
  return organizations.find((o) => o.slug === slug)
}

export function getFeaturedOrganizations(): Organization[] {
  const featured = dataConfig.featuredSlugs
    .map((slug) => getOrganizationBySlug(slug))
    .filter((o): o is Organization => Boolean(o))
  return featured.length > 0 ? featured : organizations.slice(0, 3)
}
