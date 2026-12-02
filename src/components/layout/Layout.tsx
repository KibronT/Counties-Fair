import { Outlet } from 'react-router-dom'
import { SiteHeader } from './SiteHeader.tsx'
import { SiteFooter } from './SiteFooter.tsx'
import { PrototypeBanner } from '../ui/PrototypeBanner.tsx'
import { hasIllustrativeRecords } from '../../data/organizations.ts'
import { useScrollToTop } from '../../hooks/useScrollToTop.ts'

export function Layout() {
  useScrollToTop()
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      {hasIllustrativeRecords && <PrototypeBanner />}
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
