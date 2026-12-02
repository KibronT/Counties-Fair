import { ArrowRight } from 'lucide-react'
import { Container } from '../components/layout/Container.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { usePageTitle } from '../hooks/usePageTitle.ts'

export function AboutPage() {
  usePageTitle('About the Network')
  return (
    <Container className="py-8 lg:py-10">
      <SectionHeading
        as="h1"
        title="About the Network"
        description="A proposed way to keep the connections made at the Capital Counties Digital Resource Fair useful throughout the year."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-10 text-lg leading-8 text-ink">
          <section aria-labelledby="idea-heading">
            <h2 id="idea-heading" className="text-2xl font-bold text-navy">
              The idea behind the fair
            </h2>
            <p className="mt-3">
              The Capital Counties Digital Resource Fair, held in Maryland in November 2026, brought together nonprofits,
              government agencies, educational institutions, and community service providers working on digital access
              and skills. Attendees were grouped by whether they <strong>needed</strong> resources such as training,
              devices, curricula, or instructors, whether they <strong>provided</strong> them, or both. Those groups then
              discussed where they could work together.
            </p>
          </section>

          <section aria-labelledby="directory-heading">
            <h2 id="directory-heading" className="text-2xl font-bold text-navy">
              Why a continuing directory matters
            </h2>
            <p className="mt-3">
              Conversations at an event are valuable, but they are hard to follow up on once business cards are filed
              away. A shared directory records who provides what, who is looking for what, and where each organization
              works, so a partnership that was not possible in a single afternoon can still happen months later.
            </p>
            <p className="mt-3">
              The directory is built around a single question: <em>Who can help my organization, and who could my
              organization help?</em>
            </p>
          </section>

          <section aria-labelledby="counties-heading">
            <h2 id="counties-heading" className="text-2xl font-bold text-navy">
              Cross-county collaboration
            </h2>
            <p className="mt-3">
              Residents cross county lines for work, school, and services every day, and so do the organizations that
              support them. A curriculum developed in one county can be taught in another; a device program in one
              community can be paired with instructors from the next. Listing organizations from Montgomery, Prince
              George&rsquo;s, and Frederick counties alongside statewide and neighboring-jurisdiction partners makes those
              connections easier to see.
            </p>
          </section>

          <section aria-labelledby="complement-heading">
            <h2 id="complement-heading" className="text-2xl font-bold text-navy">
              How providers and community organizations complement one another
            </h2>
            <p className="mt-3">
              Service providers often have expertise, instructors, equipment, or content. Community organizations often
              have trust, venues, and relationships with the residents who need those resources most. Neither can reach
              as far alone. The directory makes both sides visible, so an organization with a classroom and participants
              can find one with instructors, and a program that distributes devices can find one that teaches people to
              use them.
            </p>
          </section>

          <section aria-labelledby="prototype-heading" className="rounded-lg border border-gold/60 bg-gold-light p-6 text-base leading-7 text-gold-dark">
            <h2 id="prototype-heading" className="text-xl font-bold">
              About this prototype
            </h2>
            <p className="mt-2">
              This website is a proposed prototype for discussion. It is not endorsed by, operated by, or affiliated
              with Montgomery County, Prince George&rsquo;s County, Frederick County, the State of Maryland, or the
              organizers of the fair. The &ldquo;Capital Counties Digital Resource Network&rdquo; name is a neutral
              working identity used until ownership and branding are agreed.
            </p>
            <p className="mt-2">
              The current prototype demonstrates the potential directory using initial participant information and
              illustrative collaboration examples. Organizations labeled &ldquo;Illustrative example&rdquo; are
              fictional. No success stories, partnership statistics, or endorsements are implied.
            </p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-lg border border-line bg-white p-5" aria-labelledby="start-heading">
            <h2 id="start-heading" className="text-base font-bold text-navy">
              Start exploring
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink to="/directory" className="justify-between">
                Organization directory
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/collaborate" variant="secondary" className="justify-between">
                Collaboration opportunities
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
            </div>
          </section>
          <section className="rounded-lg border border-line bg-surface p-5 text-sm leading-6 text-ink" aria-labelledby="data-heading">
            <h2 id="data-heading" className="text-base font-bold text-navy">
              How listings are labeled
            </h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="font-semibold">Verified</dt>
                <dd>Confirmed with the organization.</dd>
              </div>
              <div>
                <dt className="font-semibold">Imported, not yet verified</dt>
                <dd>Taken from event registration and awaiting confirmation.</dd>
              </div>
              <div>
                <dt className="font-semibold">Illustrative example</dt>
                <dd>Fictional sample used to demonstrate the prototype.</dd>
              </div>
            </dl>
            <p className="mt-3">
              Person-level contact details appear only when an organization has approved them for public display.
            </p>
          </section>
        </aside>
      </div>
    </Container>
  )
}
