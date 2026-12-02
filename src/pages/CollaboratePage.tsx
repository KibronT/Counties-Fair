import { ArrowRight, BookOpen, GraduationCap, HandHelping, Handshake, Laptop, MapPin, Megaphone, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../components/layout/Container.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { COUNTIES, POPULATIONS } from '../data/taxonomies.ts'
import { hasSupportAreaData } from '../data/organizations.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'
import { directoryPath } from '../utils/urlState.ts'
import { cn } from '../utils/cn.ts'

type Picker = 'county' | 'population'

interface Pathway {
  id: string
  icon: LucideIcon
  title: string
  body: string
  to?: string
  picker?: Picker
}

/** Primary pathways use only information the roster records: status, location, population. */
const PATHWAYS: Pathway[] = [
  {
    id: 'find-providers',
    icon: HandHelping,
    title: 'Find organizations providing assistance',
    body: 'Organizations that indicated at the fair they can provide assistance.',
    to: directoryPath({ activity: 'providing', intent: 'find-providers' }),
  },
  {
    id: 'find-seekers',
    icon: Handshake,
    title: 'Find organizations seeking assistance',
    body: 'Organizations that indicated at the fair they are looking for assistance.',
    to: directoryPath({ activity: 'seeking', intent: 'find-seekers' }),
  },
  {
    id: 'my-county',
    icon: MapPin,
    title: 'Connect with organizations in my county',
    body: 'Choose a location to see every organization that marked it.',
    picker: 'county',
  },
  {
    id: 'community',
    icon: Users,
    title: 'Find organizations serving a particular population',
    body: 'Choose a community to see every organization serving it.',
    picker: 'population',
  },
  {
    id: 'both',
    icon: ArrowRight,
    title: 'Explore organizations both seeking and providing assistance',
    body: 'Organizations open to reciprocal partnerships.',
    to: directoryPath({ activity: 'both', intent: 'both' }),
  },
]

/**
 * Broader scenarios. The roster does not say which organizations offer curricula,
 * devices or training, so until verified services exist these link to the general
 * providing/seeking views rather than claiming a specific capability.
 */
const SCENARIOS: Array<{ icon: LucideIcon; title: string; body: string; links: Array<{ label: string; to: string }> }> = [
  {
    icon: BookOpen,
    title: 'Curriculum development',
    body: 'A community organization needs educational content; a training provider has expertise and instructors.',
    links: hasSupportAreaData
      ? [
          { label: 'Organizations offering curricula', to: directoryPath({ activity: 'providing', supportAreas: ['curriculum-development'] }) },
          { label: 'Organizations seeking curricula', to: directoryPath({ activity: 'seeking', supportAreas: ['curriculum-development'] }) },
        ]
      : [
          { label: 'Organizations providing assistance', to: directoryPath({ activity: 'providing' }) },
          { label: 'Organizations seeking assistance', to: directoryPath({ activity: 'seeking' }) },
        ],
  },
  {
    icon: GraduationCap,
    title: 'Community workshops and digital literacy education',
    body: 'One organization provides a venue and participants; another supplies educators.',
    links: hasSupportAreaData
      ? [
          { label: 'Training providers', to: directoryPath({ activity: 'providing', supportAreas: ['computer-training', 'digital-literacy'] }) },
          { label: 'Organizations seeking instructors', to: directoryPath({ activity: 'seeking', supportAreas: ['computer-training', 'digital-literacy'] }) },
        ]
      : [
          { label: 'Providers serving older adults', to: directoryPath({ activity: 'providing', populations: ['older-adults'] }) },
          { label: 'Providers serving English-language learners', to: directoryPath({ activity: 'providing', populations: ['english-learners'] }) },
        ],
  },
  {
    icon: Laptop,
    title: 'Technology access',
    body: 'One organization helps residents access devices or connectivity; another offers training on using them.',
    links: hasSupportAreaData
      ? [
          { label: 'Device providers', to: directoryPath({ activity: 'providing', supportAreas: ['device-assistance'] }) },
          { label: 'Digital literacy providers', to: directoryPath({ activity: 'providing', supportAreas: ['digital-literacy'] }) },
        ]
      : [
          { label: 'Providers serving low-income residents', to: directoryPath({ activity: 'providing', populations: ['low-income'] }) },
          { label: 'Organizations seeking assistance that serve low-income residents', to: directoryPath({ activity: 'seeking', populations: ['low-income'] }) },
        ],
  },
  {
    icon: Megaphone,
    title: 'Community outreach',
    body: 'A service provider wants to reach underserved communities; a trusted community organization can help with outreach.',
    links: hasSupportAreaData
      ? [
          { label: 'Organizations providing outreach', to: directoryPath({ activity: 'providing', supportAreas: ['community-outreach'] }) },
          { label: 'Organizations seeking outreach partners', to: directoryPath({ activity: 'seeking', supportAreas: ['community-outreach'] }) },
        ]
      : [
          { label: 'Organizations serving rural communities', to: directoryPath({ populations: ['rural'] }) },
          { label: 'Organizations serving veterans', to: directoryPath({ populations: ['veterans'] }) },
        ],
  },
]

export function CollaboratePage() {
  usePageTitle('Find Collaboration Opportunities')
  const [openPicker, setOpenPicker] = useState<Picker | null>(null)
  const pickerId = useId()

  const pickerOptions =
    openPicker === 'county'
      ? COUNTIES.map((c) => ({ label: c.label, to: directoryPath({ county: c.id, intent: 'my-county' }) }))
      : POPULATIONS.map((p) => ({ label: p.label, to: directoryPath({ populations: [p.id], intent: 'community' }) }))

  return (
    <Container className="py-8 lg:py-10">
      <SectionHeading
        as="h1"
        title="Find Collaboration Opportunities"
        description="At the fair, participants were grouped by whether they needed or provided resources, then talked through ways to work together. This page continues that exercise: choose what you are looking for and the directory opens with matching filters."
      />

      <section className="mt-10" aria-labelledby="kind-heading">
        <h2 id="kind-heading" className="text-2xl font-bold text-navy">
          What are you looking for?
        </h2>
        <p className="mt-2 max-w-3xl text-ink-muted">
          These pathways use the information organizations gave at the fair: whether they are seeking or providing
          assistance, where they work, and whom they serve.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PATHWAYS.map(({ id, icon: Icon, title, body, to, picker }) => {
            const inner = (
              <>
                <Icon size={24} className="shrink-0 text-teal-dark" aria-hidden="true" />
                <span className="flex-1">
                  <span className="block text-lg font-bold leading-snug text-navy">{title}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{body}</span>
                </span>
                <ArrowRight size={18} className="mt-1 shrink-0 text-teal-dark" aria-hidden="true" />
              </>
            )
            const classes =
              'flex h-full w-full items-start gap-3 rounded-md border bg-white p-5 text-left transition-colors hover:border-navy'
            const isOpen = picker !== undefined && openPicker === picker
            return (
              <li key={id} className="min-w-0">
                {to ? (
                  <Link to={to} className={cn(classes, 'border-line')}>
                    {inner}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={cn(classes, isOpen ? 'border-teal' : 'border-line')}
                    aria-expanded={isOpen}
                    aria-controls={pickerId}
                    onClick={() => setOpenPicker((current) => (current === picker ? null : picker ?? null))}
                  >
                    {inner}
                  </button>
                )}
              </li>
            )
          })}
        </ul>

        <div id={pickerId} className={cn('mt-4 rounded-md border border-teal/40 bg-pale p-5', openPicker ? 'block' : 'hidden')}>
          <h3 className="text-base font-bold text-navy">
            {openPicker === 'county' ? 'Which location?' : 'Which community do you want to reach or support?'}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {pickerOptions.map((opt) => (
              <li key={opt.to}>
                <Link
                  to={opt.to}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-white px-3 py-2 text-sm font-semibold text-navy hover:border-teal hover:bg-surface"
                >
                  {opt.label}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="scenarios-heading">
        <SectionHeading
          title="Possible partnership opportunities"
          description={
            hasSupportAreaData
              ? 'Patterns for how organizations with complementary strengths might work together. They are possibilities, not records of active partnerships.'
              : 'Patterns for how organizations with complementary strengths might work together. The event roster does not record which organizations offer curricula, devices, or training, so these links open general views of the directory; confirm specific capabilities with each organization directly.'
          }
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {SCENARIOS.map(({ icon: Icon, title, body, links }) => (
            <article key={title} className="border-t-2 border-navy pt-4">
              <h3 className="flex items-center gap-2 text-lg font-bold text-navy">
                <Icon size={20} className="text-teal-dark" aria-hidden="true" />
                {title}
              </h3>
              <p className="mt-2 text-ink">{body}</p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="inline-flex items-center gap-1 font-semibold text-teal-dark hover:underline">
                      {l.label}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 border-t border-line pt-8" aria-labelledby="next-heading">
        <h2 id="next-heading" className="text-xl font-bold text-navy">
          A guided way to discover potential partners
        </h2>
        <p className="mt-2 max-w-3xl text-ink">
          The network does not score compatibility or establish partnerships. It helps you find organizations whose
          reported status, location, and communities may complement yours, so you can reach out through the contact
          information each organization has approved for public display.
        </p>
      </section>
    </Container>
  )
}
