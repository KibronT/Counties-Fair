import { ArrowRight, Compass, HandHelping, Handshake, Link2, ListFilter, Mail, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/layout/Container.tsx'
import { HeroSearch } from '../components/home/HeroSearch.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { OrganizationGrid } from '../components/directory/OrganizationGrid.tsx'
import { directoryStats, getFeaturedOrganizations, isDemoMode } from '../data/organizations.ts'
import { directoryPath } from '../utils/urlState.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'

/** Quick searches correspond only to information the roster actually records. */
const QUICK_LINKS = [
  { label: 'Organizations seeking assistance', to: directoryPath({ activity: 'seeking' }) },
  { label: 'Organizations providing assistance', to: directoryPath({ activity: 'providing' }) },
  { label: 'Serving older adults', to: directoryPath({ populations: ['older-adults'] }) },
  { label: 'Serving youth', to: directoryPath({ populations: ['youth'] }) },
  { label: 'Serving people with disabilities', to: directoryPath({ populations: ['disabilities'] }) },
  { label: 'Serving English-language learners', to: directoryPath({ populations: ['english-learners'] }) },
  { label: 'Serving low-income communities', to: directoryPath({ populations: ['low-income'] }) },
]

const IDEAS = [
  {
    icon: HandHelping,
    title: 'Find Resources',
    body: 'Discover organizations that indicated they can provide assistance with digital access, skills, and inclusion.',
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
    body: 'Connect organizations with complementary goals, service areas, and communities.',
    to: '/collaborate',
    linkLabel: 'Explore collaboration options',
  },
]

const STEPS = [
  { icon: Compass, title: 'Explore organizations', body: 'Browse the organizations that took part in the fair.' },
  { icon: ListFilter, title: 'Filter by location, population, and status', body: 'Narrow by county, communities served, and whether an organization is seeking or providing assistance.' },
  { icon: Link2, title: 'Find potential partners', body: 'Compare organizations whose needs and offerings may complement yours.' },
  { icon: Mail, title: 'Contact them using approved information', body: 'Reach out through the public contact details each organization has approved.' },
]

const SHORTCUTS = [
  { label: 'Organizations providing assistance in Montgomery County', to: directoryPath({ activity: 'providing', county: 'montgomery' }) },
  { label: "Organizations seeking assistance in Prince George's County", to: directoryPath({ activity: 'seeking', county: 'prince-georges' }) },
  { label: 'Organizations serving rural communities in Frederick County', to: directoryPath({ county: 'frederick', populations: ['rural'] }) },
  { label: 'Organizations that both provide and seek assistance', to: directoryPath({ activity: 'both' }) },
  { label: 'Organizations working throughout Maryland', to: directoryPath({ county: 'statewide' }) },
]

export function HomePage() {
  usePageTitle()
  const featured = getFeaturedOrganizations()
  const stats = [
    { label: 'organizations listed', value: directoryStats.organizations, to: '/directory' },
    { label: 'seeking assistance', value: directoryStats.seeking, to: directoryPath({ activity: 'seeking' }) },
    { label: 'providing assistance', value: directoryStats.providing, to: directoryPath({ activity: 'providing' }) },
    ...(directoryStats.participantRecords !== null
      ? [{ label: 'participant records from the fair', value: directoryStats.participantRecords, to: '/about' }]
      : []),
  ]

  return (
    <>
      {/* Hero: navy band with the directory search built in */}
      <section className="bg-navy text-white" aria-labelledby="hero-heading">
        <Container className="py-12 lg:py-16">
          <div className="max-w-3xl">
            <h1 id="hero-heading" className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.25rem]">
              Connecting organizations. Expanding digital opportunity.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-pale sm:text-xl">
              The Capital Counties Digital Resource Network connects organizations providing and seeking digital
              inclusion resources across Montgomery, Prince George&rsquo;s, and Frederick counties. Developed following
              the Capital Counties Digital Resource Fair, the network supports ongoing collaboration, resource sharing,
              and community partnerships.
            </p>
          </div>
          <div className="mt-8 max-w-4xl">
            <HeroSearch />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
            <span className="text-pale/80">Common searches:</span>
            {QUICK_LINKS.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="rounded-sm border border-white/30 px-2.5 py-1 font-semibold text-white hover:border-white hover:bg-white/10"
              >
                {q.label}
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/directory" variant="secondary">
              Explore Organizations
              <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
            <Link
              to="/collaborate"
              className="inline-flex items-center gap-2 rounded-md border border-white/40 px-4 py-2.5 font-semibold text-white hover:bg-white/10"
            >
              Find a Partner
            </Link>
          </div>
        </Container>
      </section>

      {/* Summary figures, computed from the current dataset */}
      <section aria-labelledby="stats-heading" className="border-b border-line bg-surface">
        <Container className="py-5">
          <h2 id="stats-heading" className="sr-only">
            Directory at a glance
          </h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col">
                <dt className="order-2 text-sm text-ink-muted">{s.label}</dt>
                <dd className="text-2xl font-bold text-navy">
                  <Link to={s.to} className="hover:underline">
                    {s.value}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
          {!isDemoMode && (
            <p className="mt-3 text-sm text-ink-muted">
              Organization counts are based on what representatives reported at the fair. Participant records count
              individual attendees; several may represent the same organization.
            </p>
          )}
        </Container>
      </section>

      {/* Three ideas: editorial columns with rules, not boxes */}
      <section aria-labelledby="ideas-heading" className="border-b border-line">
        <Container className="py-12">
          <h2 id="ideas-heading" className="sr-only">
            What you can do here
          </h2>
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {IDEAS.map(({ icon: Icon, title, body, to, linkLabel }) => (
              <div key={title} className="border-t-2 border-navy pt-5">
                <div className="flex items-center gap-2.5">
                  <Icon size={22} className="text-teal-dark" aria-hidden="true" />
                  <h3 className="text-xl font-bold text-navy">{title}</h3>
                </div>
                <p className="mt-2 text-ink">{body}</p>
                <Link to={to} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-teal-dark hover:underline">
                  {linkLabel}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* How it works + shareable searches */}
      <section aria-labelledby="how-heading">
        <Container className="grid gap-12 py-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <div>
            <h2 id="how-heading" className="text-2xl font-bold text-navy sm:text-3xl">
              How the network works
            </h2>
            <ol className="mt-6 divide-y divide-line">
              {STEPS.map(({ icon: Icon, title, body }, index) => (
                <li key={title} className="flex gap-4 py-4 first:pt-0">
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
          <div className="lg:border-l lg:border-line lg:pl-10">
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">Shareable searches</h2>
            <p className="mt-2 text-ink-muted">
              Every filtered view has its own link, so a search can be sent to a colleague or another organization.
            </p>
            <ul className="mt-4 divide-y divide-line">
              {SHORTCUTS.map((s) => (
                <li key={s.to}>
                  <Link to={s.to} className="flex items-center justify-between gap-3 py-3 font-semibold text-teal-dark hover:underline">
                    {s.label}
                    <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Featured organizations */}
      <section aria-labelledby="featured-heading" className="bg-surface">
        <Container className="py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              title="From the directory"
              description={
                isDemoMode
                  ? `A preview of the ${directoryStats.organizations} organizations currently listed. Records marked “Illustrative example” are fictional placeholders.`
                  : `A preview of the ${directoryStats.organizations} organizations currently listed. Listings are drawn from the event roster and are awaiting verification by each organization.`
              }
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
