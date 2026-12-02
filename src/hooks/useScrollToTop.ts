import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Scroll to the top when the pathname changes (not on query-string changes). */
export function useScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
}
