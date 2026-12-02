import { ACTIVITY_OPTIONS, COUNTY_FILTER_OPTIONS, POPULATION_FILTER_OPTIONS, SUPPORT_AREAS } from '../../data/taxonomies.ts'
import { hasSupportAreaData } from '../../data/organizations.ts'
import type { DirectoryFilters } from '../../types/filters.ts'
import { CheckboxFilterGroup, RadioFilterGroup } from './FilterGroup.tsx'
import { Button } from '../ui/Button.tsx'

interface FilterPanelProps {
  filters: DirectoryFilters
  onChange: (patch: Partial<DirectoryFilters>) => void
  onClear: () => void
  activeCount: number
}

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
        legend="Assistance status"
        name="activity"
        options={ACTIVITY_OPTIONS}
        value={filters.activity}
        onChange={(activity) => onChange({ activity })}
      />

      <hr className="border-line" />

      <RadioFilterGroup
        legend="Location"
        name="county"
        options={COUNTY_FILTER_OPTIONS}
        value={filters.county}
        onChange={(county) => onChange({ county })}
        hint="Organizations that marked “Throughout Maryland” are listed under that option rather than under individual counties."
      />

      <hr className="border-line" />

      <CheckboxFilterGroup
        legend="Population served"
        options={POPULATION_FILTER_OPTIONS}
        values={filters.populations}
        onChange={(populations) => onChange({ populations })}
      />

      {hasSupportAreaData ? (
        <>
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
        </>
      ) : (
        <>
          <hr className="border-line" />
          <div className="min-w-0">
            <h3 className="mb-1 text-sm font-semibold text-ink-muted">Support area</h3>
            <p className="text-sm leading-5 text-ink-muted">
              Not yet available. The event roster did not record specific services. This filter will appear once
              organizations confirm the support they provide or need.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
