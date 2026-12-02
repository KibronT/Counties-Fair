import { Container } from '../components/layout/Container.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { usePageTitle } from '../hooks/usePageTitle.ts'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-dark">404</p>
        <h1 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">Page not found</h1>
        <p className="mt-3 text-lg text-ink-muted">
          The page you were looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">Go to the homepage</ButtonLink>
          <ButtonLink to="/directory" variant="secondary">
            Open the directory
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}
