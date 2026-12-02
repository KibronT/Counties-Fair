import { ArrowRight } from 'lucide-react'
import { Container } from '../components/layout/Container.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { SectionHeading } from '../components/ui/SectionHeading.tsx'
import { datasetMeta, directoryStats, isDemoMode } from '../data/organizations.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'

export function AboutPage() {
  usePageTitle('About the Network')
  return (
    <Container className="py-8 lg:py-10">
      <SectionHeading
        as="h1"
        title="About the Network"
        description="Keeping the connections made at the Capital Counties Digital Resource Fair useful throughout the year."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-10 text-lg leading-8 text-ink">
          <section aria-labelledby="origin-heading">
            <h2 id="origin-heading" className="text-2xl font-bold text-navy">
              Where the network comes from
            </h2>
            <p className="mt-3">
              The Capital Counties Digital Resource Fair brought together nonprofits, government agencies, educational
              institutions, and community service providers working on digital access and skills across Montgomery,
              Prince George&rsquo;s, and Frederick counties. Attendees were grouped by whether they{' '}
              <strong>needed</strong> resources, <strong>provided</strong> them, or both, and then discussed where they
              could work together.
            </p>
            <p className="mt-3">
              The Bizen Foundation developed this website after the fair so those conversations could continue. It
              records who is seeking assistance, who can provide it, where each organization works, and whom it serves,
              so a partnership that was not possible in a single afternoon can still happen months later.
            </p>
          </section>

          <section aria-labelledby="purpose-heading">
            <h2 id="purpose-heading" className="text-2xl font-bold text-navy">
              What the network is for
            </h2>
            <p className="mt-3">
              The directory is built around a single question: <em>Who can help my organization, and who could my
              organization help?</em> It supports digital inclusion, technology education, resource sharing, and
              cross-county collaboration. Residents cross county lines for work, school, and services every day, and
              so do the organizations that support them.
            </p>
          </section>

          <section aria-labelledby="data-heading">
            <h2 id="data-heading" className="text-2xl font-bold text-navy">
              Where the information comes from
            </h2>
            <p className="mt-3">
              Listings are imported from the fair&rsquo;s participant roster. For each attendee the roster recorded an
              organization, whether that organization was seeking or providing assistance, the counties it works in,
              and the populations it serves. Several attendees may represent one organization, so the directory shows
              one listing per organization while preserving every individual record privately for verification.
            </p>
            {!isDemoMode && datasetMeta && (
              <p className="mt-3">
                The current dataset holds {datasetMeta.participantRecords} participant records, grouped into{' '}
                {directoryStats.organizations} organization listings.
                {datasetMeta.unresolvedParticipantRecords > 0 &&
                  ` ${datasetMeta.unresolvedParticipantRecords} record${datasetMeta.unresolvedParticipantRecords === 1 ? '' : 's'} could not yet be matched to a named organization and ${datasetMeta.unresolvedParticipantRecords === 1 ? 'is' : 'are'} being reviewed.`}
              </p>
            )}
            <p className="mt-3">
              The roster did not record specific services, program descriptions, or websites. Those fields appear on a
              profile only after the organization has supplied or confirmed them. Where nothing was marked on the
              roster, a listing says so rather than guessing.
            </p>
          </section>

          <section aria-labelledby="verify-heading">
            <h2 id="verify-heading" className="text-2xl font-bold text-navy">
              How listings are verified and updated
            </h2>
            <p className="mt-3">
              Every imported listing starts as &ldquo;Imported, not yet verified.&rdquo; An organization can confirm
              its listing, correct how it is described, add a description or website, and decide which contact details
              may be shown publicly. Once confirmed, the listing is marked &ldquo;Verified.&rdquo; Corrections are
              recorded alongside the original roster entry so nothing is silently changed.
            </p>
          </section>

          <section aria-labelledby="contact-heading">
            <h2 id="contact-heading" className="text-2xl font-bold text-navy">
              Public contact information
            </h2>
            <p className="mt-3">
              Appearing on the event roster is not permission to be published. Names, email addresses, and phone
              numbers are shown only after the organization has approved them for public display. Until then a profile
              says that public contact information has not yet been confirmed.
            </p>
          </section>

          <section aria-labelledby="limits-heading" className="rounded-md border border-teal/40 bg-pale p-6 text-base leading-7 text-ink">
            <h2 id="limits-heading" className="text-xl font-bold">
              Limitations of the current data
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Assistance status is what representatives reported at the fair; it has not been independently confirmed and does not indicate current availability.</li>
              <li>A location or population that is not listed may still be served; it simply was not marked on the roster.</li>
              <li>Where several representatives from one organization gave different answers, the organization is listed as seeking or providing if any representative said yes.</li>
              <li>Some roster entries are being reviewed for possible duplicates or incomplete names and may change.</li>
              {isDemoMode && <li>Organizations labeled &ldquo;Illustrative example&rdquo; are fictional and appear only in demonstration mode.</li>}
            </ul>
            <p className="mt-3">
              This website is not endorsed by, operated by, or affiliated with Montgomery County, Prince George&rsquo;s
              County, Frederick County, or the State of Maryland.
            </p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-md border border-line bg-white p-5" aria-labelledby="start-heading">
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
          <section className="rounded-md border border-line bg-surface p-5 text-sm leading-6 text-ink" aria-labelledby="labels-heading">
            <h2 id="labels-heading" className="text-base font-bold text-navy">
              How listings are labeled
            </h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="font-semibold">Verified</dt>
                <dd>Information confirmed with the organization.</dd>
              </div>
              <div>
                <dt className="font-semibold">Imported, not yet verified</dt>
                <dd>Information imported from the event roster and awaiting organizational confirmation.</dd>
              </div>
              <div>
                <dt className="font-semibold">Illustrative example</dt>
                <dd>Fictional information used only for demonstration.</dd>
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
