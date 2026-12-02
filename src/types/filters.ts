import type { CountyId, PopulationId, SupportAreaId } from './organization.ts'

/**
 * "providing" and "seeking" include organizations that do both.
 * "neither" = answered No to both questions on the roster.
 */
export type ActivityFilter = 'all' | 'seeking' | 'providing' | 'both' | 'neither'

/** Location filter: a county id, "unspecified" (nothing marked on the roster) or "all". */
export type CountyFilter = CountyId | 'unspecified' | 'all'

/** Population filter values: population ids plus "unspecified" (nothing marked on the roster). */
export type PopulationFilter = PopulationId | 'unspecified'

export type SortOrder = 'name-asc' | 'name-desc'

/**
 * Collaboration-page intents. When present in the URL the directory shows a
 * short contextual banner explaining which shortcut produced the results.
 */
export type CollaborationIntent = 'find-providers' | 'find-seekers' | 'my-county' | 'community' | 'both'

export interface DirectoryFilters {
  query: string
  activity: ActivityFilter
  county: CountyFilter
  populations: PopulationFilter[]
  supportAreas: SupportAreaId[]
  sort: SortOrder
  intent: CollaborationIntent | null
}

export const DEFAULT_FILTERS: DirectoryFilters = {
  query: '',
  activity: 'all',
  county: 'all',
  populations: [],
  supportAreas: [],
  sort: 'name-asc',
  intent: null,
}
