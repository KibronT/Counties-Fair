import { DEFAULT_FILTERS } from '../types/filters.ts'
import type { ActivityFilter, CollaborationIntent, DirectoryFilters, SortOrder } from '../types/filters.ts'
import { isCountyId, isPopulationId, isSupportAreaId } from '../data/taxonomies.ts'

/**
 * Directory filters live in the URL query string so any search can be
 * bookmarked or shared. Example:
 *   /directory?activity=providing&county=montgomery&area=digital-literacy,computer-training
 */
export const PARAM_KEYS = {
  query: 'q',
  activity: 'activity',
  county: 'county',
  populations: 'pop',
  supportAreas: 'area',
  sort: 'sort',
  intent: 'intent',
} as const

const ACTIVITIES: ActivityFilter[] = ['all', 'seeking', 'providing', 'both']
const SORTS: SortOrder[] = ['name-asc', 'name-desc']
const INTENTS: CollaborationIntent[] = [
  'need-training',
  'provide-training',
  'curriculum',
  'need-devices',
  'provide-devices',
  'reach-community',
]

function splitList(value: string | null): string[] {
  if (!value) return []
  return Array.from(new Set(value.split(',').map((v) => v.trim()).filter(Boolean)))
}

export function parseFilters(params: URLSearchParams): DirectoryFilters {
  const activity = params.get(PARAM_KEYS.activity)
  const county = params.get(PARAM_KEYS.county)
  const sort = params.get(PARAM_KEYS.sort)
  const intent = params.get(PARAM_KEYS.intent)

  return {
    query: params.get(PARAM_KEYS.query) ?? '',
    activity: ACTIVITIES.includes(activity as ActivityFilter) ? (activity as ActivityFilter) : 'all',
    county: county && isCountyId(county) ? county : 'all',
    populations: splitList(params.get(PARAM_KEYS.populations)).filter(isPopulationId),
    supportAreas: splitList(params.get(PARAM_KEYS.supportAreas)).filter(isSupportAreaId),
    sort: SORTS.includes(sort as SortOrder) ? (sort as SortOrder) : DEFAULT_FILTERS.sort,
    intent: INTENTS.includes(intent as CollaborationIntent) ? (intent as CollaborationIntent) : null,
  }
}

/** Only non-default values are written, keeping shared URLs short. */
export function serializeFilters(filters: DirectoryFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.query.trim()) params.set(PARAM_KEYS.query, filters.query.trim())
  if (filters.activity !== 'all') params.set(PARAM_KEYS.activity, filters.activity)
  if (filters.county !== 'all') params.set(PARAM_KEYS.county, filters.county)
  if (filters.populations.length) params.set(PARAM_KEYS.populations, filters.populations.join(','))
  if (filters.supportAreas.length) params.set(PARAM_KEYS.supportAreas, filters.supportAreas.join(','))
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set(PARAM_KEYS.sort, filters.sort)
  if (filters.intent) params.set(PARAM_KEYS.intent, filters.intent)
  return params
}

/** Build a `/directory?...` path from a partial filter object. Handy for shortcut links. */
export function directoryPath(partial: Partial<DirectoryFilters>): string {
  const params = serializeFilters({ ...DEFAULT_FILTERS, ...partial })
  const qs = params.toString()
  return qs ? `/directory?${qs}` : '/directory'
}
