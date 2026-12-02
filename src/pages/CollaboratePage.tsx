import { ArrowRight, BookOpen, GraduationCap, Laptop, Megaphone, Users, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../components/layout/Container.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { POPULATIONS } from '../data/taxonomies.ts'
import type { PopulationId } from '../types/organization.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'
import { directoryPath } from '../utils/urlState.ts'
import { cn } from '../utils/cn.ts'

interface Option {
  id: string
  icon: LucideIcon
  title: string
  body: string
  to?: string
  demo?: boolean
}

const OPTIONS: Option[] = [
  {
    id: 'need-training',
    icon: GraduationCap,
    title: 'I need training or instructors',
    body: 'Find organizations that provide digital literacy or computer training.',
    to: directoryPath({ activity: 'providing', supportAreas: ['digital-literacy', 'computer-training'], intent: 'need-training' }),
  },
  {
    id: 'provide-training',
    icon: Users,
    title: 'I can provide training',
    body: 'Find organizations looking for digital literacy or computer training.',
    to: directoryPath({ activity: 'seeking', supportAreas: ['digital-literacy', 'computer-training'], intent: 'provide-training' }),
  },
  {
    id: 'curriculum',
    icon: BookOpen,
    title: 'I want to develop or share a curriculum',
    body: 'Find organizations offering curricula or seeking to develop one.',
    to: directoryPath({ supportAreas: ['curriculum-development'], intent: 'curriculum' }),
    demo: true,
  },
  {
    id: 'need-devices',
    icon: Laptop,
    title: 'I need devices or technical support',
    body: 'Find organizations that provide devices or technology support.',
    to: directoryPath({ activity: 'providing', supportAreas: ['device-assistance', 'technology-support'], intent: 'need-devices' }),
  },
  {
    id: 'provide-devices',
    icon: Wrench,
    title: 'I can provide devices or technical support',
    body: 'Find organizations seeking devices or technology support.',
    to: directoryPath({ activity: 'seeking', supportAreas: ['device-assistance', 'technology-support'], intent: 'provide-devices' }),
  },
  {
    id: 'reach-community',
    icon: Megaphone,
    title: 'I want to reach or support a particular community',
    body: 'Choose a community to see every organization serving it.',
  },
]

const SCENARIOS = [
  {
    title: 'Curriculum Partnership',
    body: 'A community organization needs educational content. A training provider has expertise and instructors.',
    links: [
      { label: 'Organizations offering curricula', to: directoryPath({ activity: 'providing', supportAreas: ['curriculum-development', 'ai-education'] }) },
      { label: 'Organizations seeking curricula', to: directoryPath({ activity: 'seeking', supportAreas: ['curriculum-development'] }) },
    ],
  },
  {
    title: 'Workshop Partnership',
    body: 'One organization provides a venue and participants. Another supplies educators.',
    links: [
      { label: 'Organizations seeking instructors', to: directoryPath({ activity: 'seeking', supportAreas: ['computer-training', 'digital-literacy'] }) },
      { label: 'Training providers', to: directoryPath({ activity: 'providing', supportAreas: ['computer-training', 'digital-literacy'] }) },
    ],
  },
  {
    title: 'Technology Access Partnership',
    body: 'One organization helps residents access devices. Another offers training on using them.',
    links: [
      { label: 'Device providers', to: directoryPath({ activity: 'providing', supportAreas: ['device-assistance'] }) },
      { label: 'Digital literacy providers', to: directoryPath({ activity: 'providing', supportAreas: ['digital-literacy'] }) },
    ],
  },
  {
    title: 'Community Outreach Partnership',
    body: 'A service provider wants to reach underserved communities. A trusted community organization can potentially help with outreach.',
    links: [
      { label: 'Organizations providing outreach', to: directoryPath({ activity: 'providing', supportAreas: ['community-outreach'] }) },
      { label: 'Organizations seeking outreach partners', to: directoryPath({ activity: 'seeking', supportAreas: ['community-outreach'] }) },
    ],
  },
]

export function CollaboratePage() {
  usePageTitle('Find Collaboration Opportunities')
  const [communityOpen, setCommunityOpen] = useState(false)
  const communityId = useId()

  return (
    <Container className="py-8 lg:py-10">
      <SectionHeading
        as="h1"
        title="Find Collaboration Opportunities"
        description="At the fair, participants were grouped by whether they needed or provided resources, then talked through ways to work together. This page recreates that exercise: choose what you are looking for and we will open the directory with matching filters."
      />

      <section className="mt-10" aria-labelledby="kind-heading">
        <h2 id="kind-heading" className="text-2xl font-bold text-navy">
          What kind of collaboration are you looking for?
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map(({ id, icon: Icon, title, body, to, demo }) => {
            const inner = (
              <>
                <Icon size={24} className="shrink-0 text-teal-dark" aria-hidden="true" />
                <span className="flex-1">
                  <span className="block text-lg font-bold leading-snug text-navy">{title}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{body}</span>
                  {demo && (
                    <span className="mt-2 inline-block rounded-sm border border-gold/60 bg-gold-light px-1.5 py-0.5 text-xs font-semibold text-gold-dark">
                      Demo scenario
                    </span>
                  )}
                </span>
                <ArrowRight size={18} className="mt-1 shrink-0 text-teal-dark" aria-hidden="true" />
              </>
            )
            const classes =
              'flex h-full w-full items-start gap-3 rounded-lg border bg-white p-5 text-left transition-colors hover:border-teal'
            return (
              <li key={id} className="min-w-0">
                {to ? (
                  <Link to={to} className={cn(classes, 'border-line')}>
                    {inner}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={cn(classes, communityOpen ? 'border-teal' : 'border-line')}
                    aria-expanded={communityOpen}
                    aria-controls={communityId}
                    onClick={() => setCommunityOpen((v) => !v)}
                  >
                    {inner}
                  </button>
                )}
              </li>
            )
          })}
        </ul>

        <div id={communityId} className={cn('mt-4 rounded-lg border border-teal/40 bg-pale p-5', communityOpen ? 'block' : 'hidden')}>
          <h3 className="text-base font-bold text-navy">Which community do you want to reach or support?</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {POPULATIONS.map((p) => (
              <li key={p.id}>
                <Link
                  to={directoryPath({ populations: [p.id as PopulationId], intent: 'reach-community' })}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-white px-3 py-2 text-sm font-semibold text-navy hover:border-teal hover:bg-surface"
                >
                  {p.label}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="scenarios-heading">
        <SectionHeading
          title="Example partnership scenarios"
          description="These are illustrative patterns for how organizations with complementary strengths might work together. They are examples, not records of signed or active partnerships."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {SCENARIOS.map((s) => (
            <article key={s.title} className="rounded-lg border border-line bg-white p-5">
              <h3 className="text-lg font-bold text-navy">{s.title}</h3>
              <p className="mt-2 text-ink">{s.body}</p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {s.links.map((l) => (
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

      <section className="mt-14 rounded-lg border border-line bg-white p-6" aria-labelledby="next-heading">
        <h2 id="next-heading" className="text-xl font-bold text-navy">
          A guided way to discover partners, not a social network
        </h2>
        <p className="mt-2 max-w-3xl text-ink">
          The network does not score or rank compatibility. It helps you find organizations whose stated needs and
          offerings complement yours, then connect through the contact information each organization has approved for
          public display.
        </p>
      </section>
    </Container>
  )
}
