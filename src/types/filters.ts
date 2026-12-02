import type { CountyId, PopulationId, SupportAreaId } from './organization.ts'

/** "providing" and "seeking" include organizations that do both. */
export type ActivityFilter = 'all' | 'seeking' | 'providing' | 'both'

export type SortOrder = 'name-asc' | 'name-desc'

/**
 * Collaboration-page intents. When present in the URL the directory shows a
 * short contextual banner explaining which shortcut produced the results.
 */
export type CollaborationIntent =
  | 'need-training'
  | 'provide-training'
  | 'curriculum'
  | 'need-devices'
  | 'provide-devices'
  | 'reach-community'

export interface DirectoryFilters {
  query: string
  activity: ActivityFilter
  county: CountyId | 'all'
  populations: PopulationId[]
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
