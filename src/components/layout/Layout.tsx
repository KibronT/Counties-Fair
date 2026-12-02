import { Outlet } from 'react-router-dom'
import { SiteHeader } from './SiteHeader.tsx'
import { SiteFooter } from './SiteFooter.tsx'
import { PrototypeBanner } from '../ui/PrototypeBanner.tsx'
import { hasIllustrativeRecords, isAwaitingImport, isDemoMode } from '../../data/organizations.ts'
import { useScrollToTop } from '../../hooks/useScrollToTop.ts'

function DataStatusBanner() {
  if (isDemoMode && hasIllustrativeRecords) return <PrototypeBanner />
  if (isAwaitingImport) {
    return (
      <PrototypeBanner label="No data" tone="data">
        No roster has been imported yet. Run the importer to populate the directory.
      </PrototypeBanner>
    )
  }
  return (
    <PrototypeBanner label="Preview" tone="data">
      Organization information is based on the Digital Resource Fair participant roster and is subject to ongoing
      verification.
    </PrototypeBanner>
  )
}

export function Layout() {
  useScrollToTop()
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <DataStatusBanner />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
