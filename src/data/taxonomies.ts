import type { CountyId, PopulationId, RecordStatus, SupportAreaId } from '../types/organization.ts'
import type { ActivityFilter, CountyFilter, PopulationFilter, SortOrder } from '../types/filters.ts'

export interface TaxonomyOption<T extends string> {
  id: T
  label: string
  /** Optional short explanation shown as help text. */
  hint?: string
}

/** Geographic categories exactly as they appear on the event roster. */
export const COUNTIES: TaxonomyOption<CountyId>[] = [
  { id: 'montgomery', label: 'Montgomery County' },
  { id: 'prince-georges', label: "Prince George's County" },
  { id: 'frederick', label: 'Frederick County' },
  { id: 'statewide', label: 'Throughout Maryland' },
  { id: 'other', label: 'Other counties / DC / VA' },
]

export const UNSPECIFIED_COUNTY: TaxonomyOption<'unspecified'> = {
  id: 'unspecified',
  label: 'Location not specified',
  hint: 'No geographic category was marked on the roster',
}

/** Location filter choices: all, each roster category, then "not specified". */
export const COUNTY_FILTER_OPTIONS: TaxonomyOption<CountyFilter>[] = [
  { id: 'all', label: 'All locations' },
  ...COUNTIES,
  UNSPECIFIED_COUNTY,
]

/** Population categories exactly as they appear on the event roster. */
export const POPULATIONS: TaxonomyOption<PopulationId>[] = [
  { id: 'low-income', label: 'Low-income residents' },
  { id: 'disabilities', label: 'People with disabilities' },
  { id: 'older-adults', label: 'Older adults' },
  { id: 'youth', label: 'Youth' },
  { id: 'english-learners', label: 'English-language learners' },
  { id: 'veterans', label: 'Veterans' },
  { id: 'formerly-incarcerated', label: 'Formerly incarcerated individuals' },
  { id: 'rural', label: 'Rural communities' },
]

export const UNSPECIFIED_POPULATION: TaxonomyOption<'unspecified'> = {
  id: 'unspecified',
  label: 'Population not specified',
}

export const POPULATION_FILTER_OPTIONS: TaxonomyOption<PopulationFilter>[] = [...POPULATIONS, UNSPECIFIED_POPULATION]

/**
 * Support-area categories. The event roster does not record these; they apply
 * only to organizations whose services have been verified and entered through
 * the overrides file. The filter is hidden until such data exists.
 */
export const SUPPORT_AREAS: TaxonomyOption<SupportAreaId>[] = [
  { id: 'digital-literacy', label: 'Digital literacy' },
  { id: 'ai-education', label: 'AI education' },
  { id: 'curriculum-development', label: 'Curriculum development' },
  { id: 'computer-training', label: 'Computer training' },
  { id: 'device-assistance', label: 'Device assistance' },
  { id: 'digital-navigation', label: 'Digital navigation' },
  { id: 'technology-support', label: 'Technology support' },
  { id: 'workforce-development', label: 'Workforce development' },
  { id: 'community-outreach', label: 'Community outreach' },
]

export const ACTIVITY_OPTIONS: TaxonomyOption<ActivityFilter>[] = [
  { id: 'all', label: 'All organizations' },
  { id: 'seeking', label: 'Seeking assistance', hint: 'Includes organizations that also provide' },
  { id: 'providing', label: 'Providing assistance', hint: 'Includes organizations that also seek' },
  { id: 'both', label: 'Both seeking and providing' },
  { id: 'neither', label: 'Neither indicated', hint: 'Answered no to both questions on the roster' },
]

export const SORT_OPTIONS: TaxonomyOption<SortOrder>[] = [
  { id: 'name-asc', label: 'Name (A to Z)' },
  { id: 'name-desc', label: 'Name (Z to A)' },
]

export const RECORD_STATUS_LABELS: Record<RecordStatus, { label: string; description: string }> = {
  verified: {
    label: 'Verified',
    description: 'Information confirmed with the organization.',
  },
  'imported-unverified': {
    label: 'Imported, not yet verified',
    description:
      'Imported from the Capital Counties Digital Resource Fair participant roster and awaiting confirmation by the organization. Assistance status reflects what its representatives reported at the event.',
  },
  'illustrative-demo': {
    label: 'Illustrative example',
    description: 'A fictional sample organization used to demonstrate the prototype. Not a real organization.',
  },
}

const countyLabels = new Map(COUNTIES.map((c) => [c.id, c.label]))
const populationLabels = new Map(POPULATIONS.map((p) => [p.id, p.label]))
const supportAreaLabels = new Map(SUPPORT_AREAS.map((s) => [s.id, s.label]))

export const countyLabel = (id: CountyId): string => countyLabels.get(id) ?? id
export const populationLabel = (id: PopulationId): string => populationLabels.get(id) ?? id
export const supportAreaLabel = (id: SupportAreaId): string => supportAreaLabels.get(id) ?? id

export const countyFilterLabel = (id: CountyFilter): string =>
  id === 'all' ? 'All locations' : id === 'unspecified' ? UNSPECIFIED_COUNTY.label : countyLabel(id)
export const populationFilterLabel = (id: PopulationFilter): string =>
  id === 'unspecified' ? UNSPECIFIED_POPULATION.label : populationLabel(id)

export const isCountyId = (v: string): v is CountyId => countyLabels.has(v as CountyId)
export const isPopulationId = (v: string): v is PopulationId => populationLabels.has(v as PopulationId)
export const isSupportAreaId = (v: string): v is SupportAreaId => supportAreaLabels.has(v as SupportAreaId)
export const isCountyFilter = (v: string): v is CountyFilter => v === 'all' || v === 'unspecified' || isCountyId(v)
export const isPopulationFilter = (v: string): v is PopulationFilter => v === 'unspecified' || isPopulationId(v)
