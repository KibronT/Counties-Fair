import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { DirectoryFilters } from '../types/filters.ts'
import { DEFAULT_FILTERS } from '../types/filters.ts'
import { parseFilters, serializeFilters } from '../utils/urlState.ts'

/**
 * Directory filter state backed by the URL query string, so the browser's
 * back/forward buttons work and filtered views can be shared as links.
 *
 * Typing in the search box replaces the current history entry (otherwise each
 * keystroke would add one); discrete filter changes push a new entry.
 */
export function useDirectoryFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const update = useCallback(
    (patch: Partial<DirectoryFilters>, options: { replace?: boolean } = {}) => {
      setSearchParams(
        (current) => {
          const next = { ...parseFilters(current), ...patch }
          // Any manual change clears the collaboration-intent banner unless the patch sets it.
          if (!('intent' in patch)) next.intent = null
          return serializeFilters(next)
        },
        { replace: options.replace ?? false },
      )
    },
    [setSearchParams],
  )

  const clear = useCallback(() => {
    setSearchParams(serializeFilters({ ...DEFAULT_FILTERS, sort: filters.sort }))
  }, [setSearchParams, filters.sort])

  return { filters, update, clear }
}
