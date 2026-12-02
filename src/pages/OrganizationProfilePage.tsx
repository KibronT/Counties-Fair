import { ArrowLeft, BookOpen, HandHelping, Handshake, Lightbulb, MapPin, Users } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Container } from '../components/layout/Container.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { RecordStatusNotice } from '../components/ui/RecordStatusNotice.tsx'
import { StatusBadges } from '../components/ui/StatusBadge.tsx'
import { TagList } from '../components/ui/Tag.tsx'
import { ContactSection } from '../components/profile/ContactSection.tsx'
import { ProfileSection } from '../components/profile/ProfileSection.tsx'
import { getOrganizationBySlug } from '../data/organizations.ts'
import { countyLabel, populationLabel, supportAreaLabel } from '../data/taxonomies.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'
import { midSentence, statusSentence } from '../utils/format.ts'
import { directoryPath } from '../utils/urlState.ts'

export function OrganizationProfilePage() {
  const { slug = '' } = useParams()
  const location = useLocation()
  const org = getOrganizationBySlug(slug)
  usePageTitle(org ? org.name : 'Organization not found')

  const backTo = (location.state as { from?: string } | null)?.from ?? '/directory'

  if (!org) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-dark">Not found</p>
          <h1 className="mt-2 text-3xl font-bold text-navy">We couldn&rsquo;t find that organization</h1>
          <p className="mt-3 text-ink-muted">
            The link may be out of date, or the organization may not be listed yet. You can browse the directory or
            search for it by name.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <ButtonLink to="/directory">Back to Directory</ButtonLink>
          </div>
        </div>
      </Container>
    )
  }

  const isDemo = org.recordStatus === 'illustrative-demo'

  return (
    <Container className="py-8 lg:py-10">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={backTo} className="inline-flex items-center gap-1.5 font-semibold text-teal-dark hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Directory
        </Link>
      </nav>

      <header className="mt-4 border-b-2 border-navy pb-6">
        <StatusBadges organization={org} size="md" />
        <h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">{org.name}</h1>
        <p className="mt-2 flex items-start gap-1.5 text-base text-ink-muted">
          <MapPin size={18} className="mt-1 shrink-0" aria-hidden="true" />
          <span>
            <span className="sr-only">Location: </span>
            {org.counties.length > 0 ? org.counties.map(countyLabel).join(' · ') : 'Location not recorded'}
            {org.serviceAreas.length > 0 && (
              <span className="block text-sm">Service area: {org.serviceAreas.join(', ')}</span>
            )}
          </span>
        </p>
        <p className="mt-2 text-base text-ink">{statusSentence(org)}.</p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-6">
            <RecordStatusNotice status={org.recordStatus} source={org.source} />
          </div>

          <ProfileSection title="About the organization" icon={BookOpen} isEmpty={!org.description} emptyMessage="A description has not yet been provided by this organization.">
            <p className="text-base leading-7 text-ink">{org.description}</p>
          </ProfileSection>

          <ProfileSection
            title="What we provide"
            icon={HandHelping}
            isEmpty={org.offeredServices.length === 0 && !org.providingDetail}
            emptyMessage={org.providingAssistance ? 'Offered services have not yet been detailed.' : 'This organization has not listed services it provides.'}
          >
            <TagList items={org.offeredServices.map(supportAreaLabel)} tone="teal" label="Services provided" />
            {org.providingDetail && <p className="mt-3 text-base leading-7 text-ink">{org.providingDetail}</p>}
          </ProfileSection>

          <ProfileSection
            title="What we're looking for"
            icon={Handshake}
            isEmpty={org.requestedServices.length === 0 && !org.seekingDetail}
            emptyMessage={org.seekingAssistance ? 'Requested assistance has not yet been detailed.' : 'This organization has not listed assistance it is seeking.'}
          >
            <TagList items={org.requestedServices.map(supportAreaLabel)} tone="navy" label="Assistance sought" />
            {org.seekingDetail && <p className="mt-3 text-base leading-7 text-ink">{org.seekingDetail}</p>}
          </ProfileSection>

          <ProfileSection title="Communities served" icon={Users} isEmpty={org.populationsServed.length === 0} emptyMessage="Communities served have not yet been recorded.">
            <TagList items={org.populationsServed.map(populationLabel)} label="Communities served" />
          </ProfileSection>

          <ProfileSection
            title="Potential collaboration areas"
            icon={Lightbulb}
            isEmpty={org.collaborationInterests.length === 0}
            emptyMessage="Collaboration interests have not yet been recorded for this organization."
          >
            {isDemo && (
              <p className="mb-3 text-sm font-semibold text-ink-muted">
                Illustrative examples for this fictional organization. Not a record of actual partnerships.
              </p>
            )}
            <ul className="list-disc space-y-1.5 pl-5 text-base leading-7 text-ink">
              {org.collaborationInterests.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </ProfileSection>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start" aria-label="Contact and related searches">
          <ContactSection organization={org} />

          <section className="rounded-md border border-line bg-white p-5" aria-labelledby="related-heading">
            <h2 id="related-heading" className="text-base font-bold text-navy">
              Find similar organizations
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {org.counties.slice(0, 2).map((c) => (
                <li key={c}>
                  <Link to={directoryPath({ county: c })} className="font-semibold text-teal-dark hover:underline">
                    All organizations in {countyLabel(c)}
                  </Link>
                </li>
              ))}
              {org.requestedServices.slice(0, 2).map((a) => (
                <li key={`req-${a}`}>
                  <Link
                    to={directoryPath({ activity: 'providing', supportAreas: [a] })}
                    className="font-semibold text-teal-dark hover:underline"
                  >
                    Providers of {midSentence(supportAreaLabel(a))}
                  </Link>
                </li>
              ))}
              {org.offeredServices.slice(0, 2).map((a) => (
                <li key={`off-${a}`}>
                  <Link
                    to={directoryPath({ activity: 'seeking', supportAreas: [a] })}
                    className="font-semibold text-teal-dark hover:underline"
                  >
                    Organizations seeking {midSentence(supportAreaLabel(a))}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </Container>
  )
}
