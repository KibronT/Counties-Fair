import { Link } from 'react-router-dom'
import { Logo } from '../ui/Logo.tsx'
import { Container } from './Container.tsx'
import { isDemoMode } from '../../data/organizations.ts'

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-navy-deep text-pale">
      <Container className="grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo inverse />
          <p className="mt-4 max-w-md text-sm leading-6 text-pale/85">
            A regional network connecting organizations that provide and seek digital inclusion resources across
            Montgomery, Prince George&rsquo;s, and Frederick counties. Developed by the Bizen Foundation following the
            Capital Counties Digital Resource Fair.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-base font-semibold text-white">Explore</h2>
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
          <h2 className="text-base font-semibold text-white">About the data</h2>
          <p className="mt-3 text-sm leading-6 text-pale/85">
            {isDemoMode
              ? 'Listings marked “Illustrative example” are fictional. '
              : 'Listings are based on the event participant roster and are subject to verification. '}
            Contact details are shown only when an organization has approved them for public display.
          </p>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-4 text-xs text-pale/70">
          Capital Counties Digital Resource Network. Not an official publication of any county or state agency.
        </Container>
      </div>
    </footer>
  )
}
