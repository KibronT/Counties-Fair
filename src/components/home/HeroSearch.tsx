import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { COUNTIES } from '../../data/taxonomies.ts'
import type { CountyId } from '../../types/organization.ts'
import { directoryPath } from '../../utils/urlState.ts'

/** Homepage search form. Submits straight into the directory with the query and county applied. */
export function HeroSearch() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [county, setCounty] = useState<CountyId | 'all'>('all')
  const queryId = useId()
  const countyId = useId()

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    navigate(directoryPath({ query, county }))
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label="Search the organization directory"
      className="grid gap-3 rounded-md bg-white p-3 sm:grid-cols-[1fr_auto_auto] sm:items-end sm:gap-2"
    >
      <div>
        <label htmlFor={queryId} className="mb-1 block text-sm font-semibold text-navy">
          What are you looking for?
        </label>
        <div className="relative">
          <Search size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            id={queryId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Organization name, county, older adults, youth, veterans…"
            autoComplete="off"
            className="w-full rounded-md border border-line-strong py-2.5 pl-10 pr-3 text-base text-ink placeholder:text-ink-muted/80 focus:border-teal"
          />
        </div>
      </div>
      <div>
        <label htmlFor={countyId} className="mb-1 block text-sm font-semibold text-navy">
          Where?
        </label>
        <select
          id={countyId}
          value={county}
          onChange={(e) => setCounty(e.target.value as CountyId | 'all')}
          className="w-full rounded-md border border-line-strong bg-white px-3 py-2.5 text-base text-ink sm:w-56"
        >
          <option value="all">All locations</option>
          {COUNTIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-md bg-navy px-5 py-2.5 text-base font-semibold text-white hover:bg-navy-dark"
      >
        Search directory
      </button>
    </form>
  )
}
