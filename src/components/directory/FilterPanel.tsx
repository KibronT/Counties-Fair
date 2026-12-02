import { ACTIVITY_OPTIONS, COUNTIES, POPULATIONS, SUPPORT_AREAS } from '../../data/taxonomies.ts'
import type { TaxonomyOption } from '../../data/taxonomies.ts'
import type { CountyId } from '../../types/organization.ts'
import type { DirectoryFilters } from '../../types/filters.ts'
import { CheckboxFilterGroup, RadioFilterGroup } from './FilterGroup.tsx'
import { Button } from '../ui/Button.tsx'

interface FilterPanelProps {
  filters: DirectoryFilters
  onChange: (patch: Partial<DirectoryFilters>) => void
  onClear: () => void
  activeCount: number
}

const COUNTY_OPTIONS: TaxonomyOption<CountyId | 'all'>[] = [{ id: 'all', label: 'All locations' }, ...COUNTIES]

export function FilterPanel({ filters, onChange, onClear, activeCount }: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-navy">Filters</h2>
        <Button variant="ghost" size="sm" onClick={onClear} disabled={activeCount === 0}>
          Clear filters
        </Button>
      </div>

      <RadioFilterGroup
        legend="Organization activity"
        name="activity"
        options={ACTIVITY_OPTIONS}
        value={filters.activity}
        onChange={(activity) => onChange({ activity })}
      />

      <hr className="border-line" />

      <RadioFilterGroup
        legend="Location"
        name="county"
        options={COUNTY_OPTIONS}
        value={filters.county}
        onChange={(county) => onChange({ county })}
      />

      <hr className="border-line" />

      <CheckboxFilterGroup
        legend="Population served"
        options={POPULATIONS}
        values={filters.populations}
        onChange={(populations) => onChange({ populations })}
      />

      <hr className="border-line" />

      <CheckboxFilterGroup
        legend="Support area"
        options={SUPPORT_AREAS}
        values={filters.supportAreas}
        onChange={(supportAreas) => onChange({ supportAreas })}
        hint={
          filters.activity === 'providing'
            ? 'Matches services organizations provide.'
            : filters.activity === 'seeking'
              ? 'Matches assistance organizations are looking for.'
              : 'Matches services provided or assistance sought.'
        }
      />
    </div>
  )
}
