import { Link } from 'react-router-dom'
import { Logo } from '../ui/Logo.tsx'
import { Container } from './Container.tsx'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-navy text-pale">
      <Container className="grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo inverse />
          <p className="mt-4 max-w-md text-sm leading-6 text-pale/90">
            A proposed working network for organizations expanding digital access, education, and opportunity across
            Maryland&rsquo;s Capital Region. This website is a prototype and is not an official publication of any
            county, state agency, or event organizer.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gold">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/directory" className="hover:underline">
                Organization directory
              </Link>
            </li>
            <li>
              <Link to="/collaborate" className="hover:underline">
                Find collaboration opportunities
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:underline">
                About the network
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gold">About the data</h2>
          <p className="mt-3 text-sm leading-6 text-pale/90">
            Organization listings marked &ldquo;Illustrative example&rdquo; are fictional. Contact details are shown
            only when an organization has approved them for public display.
          </p>
        </div>
      </Container>
      <div className="border-t border-white/15">
        <Container className="py-4 text-xs text-pale/80">
          Prototype for discussion. Inspired by the Capital Counties Digital Resource Fair, Maryland, November 2026.
        </Container>
      </div>
    </footer>
  )
}
