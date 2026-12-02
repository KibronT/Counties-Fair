import { useEffect } from 'react'

const SITE = 'Capital Counties Digital Resource Network'

/** Keep the document title in sync with the current page for tabs, history, and screen readers. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : SITE
  }, [title])
}
