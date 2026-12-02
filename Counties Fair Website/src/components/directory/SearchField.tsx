import { Search, X } from 'lucide-react'
import { useId } from 'react'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
}

export function SearchField({
  value,
  onChange,
  label = 'Search organizations',
  placeholder = 'Search by name, service, need, county, or community served',
}: SearchFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-navy">
        {label}
      </label>
      <div className="relative">
        <Search size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-describedby={hintId}
          autoComplete="off"
          className="w-full rounded-md border border-line-strong bg-white py-3 pl-10 pr-10 text-base text-ink placeholder:text-ink-muted/80 focus:border-teal"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-ink-muted hover:bg-pale hover:text-navy"
            aria-label="Clear search"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <p id={hintId} className="mt-1 text-sm text-ink-muted">
        Results update as you type. No need to press Enter.
      </p>
    </div>
  )
}
