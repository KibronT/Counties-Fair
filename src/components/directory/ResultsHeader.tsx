import { ArrowUpDown } from 'lucide-react'
import { useId } from 'react'
import { SORT_OPTIONS } from '../../data/taxonomies.ts'
import type { SortOrder } from '../../types/filters.ts'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.ts'

interface ResultsHeaderProps {
  count: number
  total: number
  sort: SortOrder
  onSortChange: (sort: SortOrder) => void
}

export function ResultsHeader({ count, total, sort, onSortChange }: ResultsHeaderProps) {
  const sortId = useId()
  const summary = count === total ? `Showing all ${total} organizations` : `${count} of ${total} organizations match`
  // Debounce the announcement so screen readers are not flooded while typing.
  const announced = useDebouncedValue(summary, 600)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
      <p className="text-base font-semibold text-navy" aria-hidden="true">
        {summary}
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {announced}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor={sortId} className="flex items-center gap-1.5 text-sm font-semibold text-navy">
          <ArrowUpDown size={16} aria-hidden="true" />
          Sort by
        </label>
        <select
          id={sortId}
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOrder)}
          className="rounded-md border border-line-strong bg-white px-2.5 py-1.5 text-sm text-ink"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
