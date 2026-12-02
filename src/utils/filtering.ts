import type { Organization } from '../types/organization.ts'
import type { DirectoryFilters } from '../types/filters.ts'
import { countyLabel, populationLabel, supportAreaLabel } from '../data/taxonomies.ts'

/** Normalize text for case- and accent-insensitive matching. */
function normalize(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/** Build the searchable text for an organization once; cached per record. */
const searchTextCache = new WeakMap<Organization, string>()

export function searchableText(org: Organization): string {
  const cached = searchTextCache.get(org)
  if (cached) return cached
  const parts = [
    org.name,
    org.description ?? '',
    org.providingDetail ?? '',
    org.seekingDetail ?? '',
    ...org.offeredServices.map(supportAreaLabel),
    ...org.requestedServices.map(supportAreaLabel),
    ...org.counties.map(countyLabel),
    ...org.serviceAreas,
    ...org.populationsServed.map(populationLabel),
    ...org.collaborationInterests,
  ]
  const text = normalize(parts.join(' \n '))
  searchTextCache.set(org, text)
  return text
}

/** Every whitespace-separated term in the query must appear somewhere in the record. */
export function matchesQuery(org: Organization, query: string): boolean {
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const haystack = searchableText(org)
  return terms.every((term) => haystack.includes(term))
}

export function matchesActivity(org: Organization, activity: DirectoryFilters['activity']): boolean {
  switch (activity) {
    case 'seeking':
      return org.seekingAssistance
    case 'providing':
      return org.providingAssistance
    case 'both':
      return org.seekingAssistance && org.providingAssistance
    default:
      return true
  }
}

export function matchesCounty(org: Organization, county: DirectoryFilters['county']): boolean {
  return county === 'all' || org.counties.includes(county)
}

/** Within a group the selected values are OR'ed: any match passes. */
export function matchesPopulations(org: Organization, populations: DirectoryFilters['populations']): boolean {
  return populations.length === 0 || populations.some((p) => org.populationsServed.includes(p))
}

/**
 * Support areas match against offered services, requested services, or both
 * depending on the activity filter, so "Providing assistance" + "Digital literacy"
 * finds organizations that offer digital literacy rather than ones asking for it.
 */
export function matchesSupportAreas(org: Organization, filters: DirectoryFilters): boolean {
  if (filters.supportAreas.length === 0) return true
  const pool =
    filters.activity === 'providing'
      ? org.offeredServices
      : filters.activity === 'seeking'
        ? org.requestedServices
        : [...org.offeredServices, ...org.requestedServices]
  return filters.supportAreas.some((area) => pool.includes(area))
}

export function applyFilters(records: Organization[], filters: DirectoryFilters): Organization[] {
  const result = records.filter(
    (org) =>
      matchesQuery(org, filters.query) &&
      matchesActivity(org, filters.activity) &&
      matchesCounty(org, filters.county) &&
      matchesPopulations(org, filters.populations) &&
      matchesSupportAreas(org, filters),
  )
  return sortOrganizations(result, filters.sort)
}

export function sortOrganizations(records: Organization[], sort: DirectoryFilters['sort']): Organization[] {
  const sorted = [...records].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
  return sort === 'name-desc' ? sorted.reverse() : sorted
}

/** Number of non-default filter controls in use (excluding sort). */
export function countActiveFilters(filters: DirectoryFilters): number {
  let n = 0
  if (filters.query.trim()) n += 1
  if (filters.activity !== 'all') n += 1
  if (filters.county !== 'all') n += 1
  n += filters.populations.length
  n += filters.supportAreas.length
  return n
}
