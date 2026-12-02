import { X } from 'lucide-react'
import { ACTIVITY_OPTIONS, countyFilterLabel, populationFilterLabel, supportAreaLabel } from '../../data/taxonomies.ts'
import type { DirectoryFilters } from '../../types/filters.ts'

interface ActiveFilterChipsProps {
  filters: DirectoryFilters
  onChange: (patch: Partial<DirectoryFilters>) => void
}

interface Chip {
  key: string
  label: string
  remove: () => void
}

/** Shows the filters currently applied, each removable with one click. */
export function ActiveFilterChips({ filters, onChange }: ActiveFilterChipsProps) {
  const chips: Chip[] = []

  if (filters.query.trim()) {
    chips.push({ key: 'q', label: `Search: “${filters.query.trim()}”`, remove: () => onChange({ query: '' }) })
  }
  if (filters.activity !== 'all') {
    const label = ACTIVITY_OPTIONS.find((o) => o.id === filters.activity)?.label ?? filters.activity
    chips.push({ key: 'activity', label, remove: () => onChange({ activity: 'all' }) })
  }
  if (filters.county !== 'all') {
    chips.push({ key: 'county', label: countyFilterLabel(filters.county), remove: () => onChange({ county: 'all' }) })
  }
  filters.populations.forEach((p) =>
    chips.push({
      key: `pop-${p}`,
      label: populationFilterLabel(p),
      remove: () => onChange({ populations: filters.populations.filter((x) => x !== p) }),
    }),
  )
  filters.supportAreas.forEach((a) =>
    chips.push({
      key: `area-${a}`,
      label: supportAreaLabel(a),
      remove: () => onChange({ supportAreas: filters.supportAreas.filter((x) => x !== a) }),
    }),
  )

  if (chips.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={chip.remove}
            className="inline-flex items-center gap-1 rounded-sm border border-teal/40 bg-pale px-2.5 py-1 text-sm font-medium text-navy hover:bg-pale-dark"
          >
            {chip.label}
            <X size={14} aria-hidden="true" />
            <span className="sr-only">(remove filter)</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
