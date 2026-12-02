import { ArrowRight, Compass, HandHelping, Handshake, Link2, ListFilter, Mail, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/layout/Container.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { OrganizationGrid } from '../components/directory/OrganizationGrid.tsx'
import { getFeaturedOrganizations, organizations } from '../data/organizations.ts'
import { directoryPath } from '../utils/urlState.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'

const IDEAS = [
  {
    icon: HandHelping,
    title: 'Find Resources',
    body: 'Discover organizations offering digital literacy training, technology assistance, and educational resources.',
    to: directoryPath({ activity: 'providing' }),
    linkLabel: 'See providers',
  },
  {
    icon: Search,
    title: 'Identify Needs',
    body: 'Find organizations seeking support or partnership opportunities.',
    to: directoryPath({ activity: 'seeking' }),
    linkLabel: 'See who is seeking help',
  },
  {
    icon: Handshake,
    title: 'Build Partnerships',
    body: 'Connect organizations with complementary goals, services, and communities.',
    to: '/collaborate',
    linkLabel: 'Explore collaboration options',
  },
]

const STEPS = [
  { icon: Compass, title: 'Explore organizations', body: 'Browse the directory of providers and community organizations.' },
  { icon: ListFilter, title: 'Filter by location, resources, and needs', body: 'Narrow by county, population served, and support area.' },
  { icon: Link2, title: 'Find potential partners', body: 'Compare what organizations provide with what others are looking for.' },
  { icon: Mail, title: 'Contact them using approved information', body: 'Reach out through the public contact details each organization has approved.' },
]

const SHORTCUTS = [
  { label: 'Training providers in Montgomery County', to: directoryPath({ activity: 'providing', county: 'montgomery', supportAreas: ['digital-literacy', 'computer-training'] }) },
  { label: "Organizations seeking help in Prince George's County", to: directoryPath({ activity: 'seeking', county: 'prince-georges' }) },
  { label: 'Organizations serving older adults', to: directoryPath({ populations: ['older-adults'] }) },
  { label: 'Device assistance across the region', to: directoryPath({ supportAreas: ['device-assistance'] }) },
]

export function HomePage() {
  usePageTitle()
  const featured = getFeaturedOrganizations()

  return (
    <>
      {/* Hero: compact, text-led, no stock imagery */}
      <section className="border-b border-line bg-white">
        <Container className="grid gap-10 py-12 lg:grid-cols-[3fr_2fr] lg:items-center lg:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-dark">Capital Counties Digital Resource Network</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight text-navy sm:text-5xl">
              Connecting organizations. Expanding digital opportunity.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-ink-muted sm:text-xl">
              Find digital resource providers, connect with community partners, and build collaborations across
              Maryland&rsquo;s Capital Region.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to="/directory">
                Explore Organizations
                <ArrowRight size={18} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/collaborate" variant="secondary">
                Find a Partner
              </ButtonLink>
            </div>
          </div>

          <aside className="rounded-lg border border-line bg-surface p-5" aria-labelledby="who-heading">
            <h2 id="who-heading" className="text-base font-bold text-navy">
              Who this network is for
            </h2>
            <ul className="mt-3 space-y-2 text-base text-ink">
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                Nonprofits and community organizations
              </li>
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                Government agencies and libraries
              </li>
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                Schools, colleges, and training providers
              </li>
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                Technology and device programs
              </li>
            </ul>
            <p className="mt-4 border-t border-line pt-3 text-sm text-ink-muted">
              The key question the directory answers: <em>Who can help my organization, and who could my organization help?</em>
            </p>
          </aside>
        </Container>
      </section>

      {/* Three ideas */}
      <section aria-labelledby="ideas-heading">
        <Container className="py-12">
          <h2 id="ideas-heading" className="sr-only">
            What you can do here
          </h2>
          <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
            {IDEAS.map(({ icon: Icon, title, body, to, linkLabel }) => (
              <div key={title} className="flex flex-col bg-white p-6">
                <Icon size={26} className="text-teal-dark" aria-hidden="true" />
                <h3 className="mt-3 text-xl font-bold text-navy">{title}</h3>
                <p className="mt-2 flex-1 text-ink">{body}</p>
                <Link to={to} className="mt-4 inline-flex items-center gap-1.5 font-semibold text-teal-dark hover:underline">
                  {linkLabel}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* How it works + shareable searches */}
      <section className="border-y border-line bg-white" aria-labelledby="how-heading">
        <Container className="grid gap-10 py-12 lg:grid-cols-[3fr_2fr]">
          <div>
            <SectionHeading title="How the network works" />
            <ol className="mt-6 space-y-5">
              {STEPS.map(({ icon: Icon, title, body }, index) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy text-base font-bold text-white" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-navy">
                      <Icon size={18} className="text-teal-dark" aria-hidden="true" />
                      {title}
                    </h3>
                    <p className="mt-0.5 text-ink">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-lg border border-line bg-surface p-5">
            <h3 className="text-lg font-bold text-navy">Shareable searches</h3>
            <p className="mt-1 text-sm text-ink-muted">
              Every filtered view has its own link, so a search can be sent to a colleague or another organization.
            </p>
            <ul className="mt-4 space-y-2">
              {SHORTCUTS.map((s) => (
                <li key={s.to}>
                  <Link to={s.to} className="inline-flex items-center gap-1.5 font-semibold text-teal-dark hover:underline">
                    <ArrowRight size={16} aria-hidden="true" />
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Featured organizations */}
      <section aria-labelledby="featured-heading">
        <Container className="py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              title="From the directory"
              description={`A preview of the ${organizations.length} organizations currently listed. Records marked “Illustrative example” are fictional placeholders.`}
            />
            <ButtonLink to="/directory" variant="secondary">
              Open the full directory
              <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-8">
            <OrganizationGrid organizations={featured} columns={3} />
          </div>
        </Container>
      </section>
    </>
  )
}
