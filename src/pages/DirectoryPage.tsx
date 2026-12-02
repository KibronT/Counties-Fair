import { SlidersHorizontal, X } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { Container } from '../components/layout/Container.tsx'
import { Button } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { ActiveFilterChips } from '../components/directory/ActiveFilterChips.tsx'
import { FilterPanel } from '../components/directory/FilterPanel.tsx'
import { IntentBanner } from '../components/directory/IntentBanner.tsx'
import { OrganizationGrid } from '../components/directory/OrganizationGrid.tsx'
import { ResultsHeader } from '../components/directory/ResultsHeader.tsx'
import { SearchField } from '../components/directory/SearchField.tsx'
import { isAwaitingImport, isDemoMode, organizations } from '../data/organizations.ts'
import { useDirectoryFilters } from '../hooks/useDirectoryFilters.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'
import { applyFilters, countActiveFilters } from '../utils/filtering.ts'
import { cn } from '../utils/cn.ts'

export function DirectoryPage() {
  usePageTitle('Organization Directory')
  const { filters, update, clear } = useDirectoryFilters()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const panelId = useId()

  const results = useMemo(() => applyFilters(organizations, filters), [filters])
  const activeCount = countActiveFilters(filters)

  return (
    <Container className="py-8 lg:py-10">
      <SectionHeading
        as="h1"
        title="Organization Directory"
        description={
          isDemoMode
            ? 'Explore organizations working to expand digital access, education, and opportunity across Maryland.'
            : "Organizations that took part in the Capital Counties Digital Resource Fair across Montgomery, Prince George's, and Frederick counties. Listings reflect what each organization reported at the event and are awaiting verification."
        }
      />

      <div className="mt-6 max-w-3xl">
        <SearchField value={filters.query} onChange={(query) => update({ query }, { replace: true })} />
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-[280px_1fr] lg:gap-8 xl:grid-cols-[300px_1fr]">
        {/* Mobile filter toggle */}
        <div className="mb-4 lg:hidden">
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            aria-expanded={mobileFiltersOpen}
            aria-controls={panelId}
            onClick={() => setMobileFiltersOpen((v) => !v)}
          >
            {mobileFiltersOpen ? <X size={18} aria-hidden="true" /> : <SlidersHorizontal size={18} aria-hidden="true" />}
            {mobileFiltersOpen ? 'Hide filters' : 'Show filters'}
            {activeCount > 0 && (
              <span className="rounded-sm bg-navy px-1.5 py-0.5 text-xs text-white">
                {activeCount}
                <span className="sr-only"> active</span>
              </span>
            )}
          </Button>
        </div>

        {/* Filter sidebar (always visible on desktop, collapsible on mobile) */}
        <aside
          id={panelId}
          aria-label="Directory filters"
          className={cn(
            'rounded-md border border-line bg-white p-5 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:self-start',
            mobileFiltersOpen ? 'block mb-6' : 'hidden',
          )}
        >
          <FilterPanel filters={filters} onChange={(patch) => update(patch)} onClear={clear} activeCount={activeCount} />
          <div className="mt-6 lg:hidden">
            <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
              Show {results.length} {results.length === 1 ? 'result' : 'results'}
            </Button>
          </div>
        </aside>

        {/* Results */}
        <section aria-labelledby="results-heading" className="min-w-0">
          <h2 id="results-heading" className="sr-only">
            Results
          </h2>

          {filters.intent && (
            <div className="mb-4">
              <IntentBanner intent={filters.intent} onDismiss={() => update({ intent: null }, { replace: true })} />
            </div>
          )}

          <ResultsHeader
            count={results.length}
            total={organizations.length}
            sort={filters.sort}
            onSortChange={(sort) => update({ sort }, { replace: true })}
          />

          {activeCount > 0 && (
            <div className="mt-3">
              <ActiveFilterChips filters={filters} onChange={(patch) => update(patch)} />
            </div>
          )}

          <div className="mt-5">
            {results.length > 0 ? (
              <OrganizationGrid organizations={results} headingLevel="h3" />
            ) : isAwaitingImport ? (
              <EmptyState
                title="No organizations have been imported yet"
                description="The directory is in real-data mode but the participant roster has not been imported. Run the importer described in the project README, or switch to demo mode."
              />
            ) : (
              <EmptyState
                title="No organizations match these filters"
                description="Try removing a filter, choosing a broader location, or searching with a different word. Organizations are matched on names, locations, populations served, and any verified descriptions or services."
                action={<Button onClick={clear}>Clear all filters</Button>}
              />
            )}
          </div>
        </section>
      </div>
    </Container>
  )
}
