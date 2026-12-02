import { ArrowLeft, BookOpen, HandHelping, Handshake, Lightbulb, MapPin, Users } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Container } from '../components/layout/Container.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'
import { RecordStatusNotice } from '../components/ui/RecordStatusNotice.tsx'
import { StatusBadges } from '../components/ui/StatusBadge.tsx'
import { TagList } from '../components/ui/Tag.tsx'
import { ContactSection } from '../components/profile/ContactSection.tsx'
import { ProfileSection } from '../components/profile/ProfileSection.tsx'
import { getOrganizationBySlug, hasSupportAreaData } from '../data/organizations.ts'
import { countyLabel, populationLabel, supportAreaLabel } from '../data/taxonomies.ts'
import { usePageTitle } from '../hooks/usePageTitle.ts'
import { fallbackDescription, midSentence, pluralize, statusSentence } from '../utils/format.ts'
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
  const isImported = org.recordStatus === 'imported-unverified'
  const fromRoster = !isDemo

  const providingEmpty = org.offeredServices.length === 0 && !org.providingDetail
  const seekingEmpty = org.requestedServices.length === 0 && !org.seekingDetail

  const providingEmptyMessage =
    org.providingAssistance === true
      ? 'This organization indicated that it can provide assistance. Specific resources or services have not yet been provided.'
      : org.providingAssistance === false
        ? 'This organization did not indicate that it provides assistance.'
        : 'No information was recorded about assistance this organization provides.'
  const seekingEmptyMessage =
    org.seekingAssistance === true
      ? 'This organization indicated that it is seeking assistance. Specific assistance needs have not yet been provided.'
      : org.seekingAssistance === false
        ? 'This organization did not indicate that it is seeking assistance.'
        : 'No information was recorded about assistance this organization is seeking.'

  // Related searches are based on shared geography, populations and complementary status only.
  const related: Array<{ key: string; label: string; to: string }> = []
  for (const c of org.counties.slice(0, 2)) {
    related.push({ key: `county-${c}`, label: `All organizations in ${countyLabel(c)}`, to: directoryPath({ county: c }) })
    if (org.providingAssistance) related.push({ key: `seek-${c}`, label: `Organizations seeking assistance in ${countyLabel(c)}`, to: directoryPath({ activity: 'seeking', county: c }) })
    if (org.seekingAssistance) related.push({ key: `prov-${c}`, label: `Organizations providing assistance in ${countyLabel(c)}`, to: directoryPath({ activity: 'providing', county: c }) })
  }
  for (const p of org.populationsServed.slice(0, 3)) {
    related.push({ key: `pop-${p}`, label: `Others serving ${midSentence(populationLabel(p))}`, to: directoryPath({ populations: [p] }) })
  }
  if (hasSupportAreaData) {
    for (const a of org.requestedServices.slice(0, 2)) related.push({ key: `req-${a}`, label: `Providers of ${midSentence(supportAreaLabel(a))}`, to: directoryPath({ activity: 'providing', supportAreas: [a] }) })
    for (const a of org.offeredServices.slice(0, 2)) related.push({ key: `off-${a}`, label: `Organizations seeking ${midSentence(supportAreaLabel(a))}`, to: directoryPath({ activity: 'seeking', supportAreas: [a] }) })
  }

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
        {org.aliases.length > 0 && (
          <p className="mt-1 text-base text-ink-muted">Also listed as: {org.aliases.join('; ')}</p>
        )}
        <p className="mt-2 flex items-start gap-1.5 text-base text-ink-muted">
          <MapPin size={18} className="mt-1 shrink-0" aria-hidden="true" />
          <span>
            <span className="sr-only">Location: </span>
            {org.counties.length > 0
              ? org.counties.map(countyLabel).join(' · ')
              : fromRoster
                ? 'Location not specified in the event roster'
                : 'Location not recorded'}
            {org.serviceAreas.length > 0 && (
              <span className="block text-sm">Service area: {org.serviceAreas.join(', ')}</span>
            )}
          </span>
        </p>
        <p className="mt-2 text-base text-ink">{statusSentence(org)}.</p>
        {org.representativeCount !== null && org.representativeCount > 0 && fromRoster && (
          <p className="mt-1 text-sm text-ink-muted">
            {pluralize(org.representativeCount, 'representative')} registered at the fair.
          </p>
        )}
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-6">
            <RecordStatusNotice status={org.recordStatus} source={org.source} />
          </div>

          <ProfileSection title="About the organization" icon={BookOpen}>
            {org.description ? (
              <p className="text-base leading-7 text-ink">{org.description}</p>
            ) : (
              <p className="text-base leading-7 text-ink">
                {fallbackDescription(org)}
                {isImported && <span className="text-ink-muted"> A description has not yet been provided by the organization.</span>}
              </p>
            )}
          </ProfileSection>

          <ProfileSection title="What they provide" icon={HandHelping} isEmpty={providingEmpty} emptyMessage={providingEmptyMessage}>
            <TagList items={org.offeredServices.map(supportAreaLabel)} tone="teal" label="Services provided" />
            {org.providingDetail && <p className="mt-3 text-base leading-7 text-ink">{org.providingDetail}</p>}
          </ProfileSection>

          <ProfileSection title="What they are looking for" icon={Handshake} isEmpty={seekingEmpty} emptyMessage={seekingEmptyMessage}>
            <TagList items={org.requestedServices.map(supportAreaLabel)} tone="navy" label="Assistance sought" />
            {org.seekingDetail && <p className="mt-3 text-base leading-7 text-ink">{org.seekingDetail}</p>}
          </ProfileSection>

          <ProfileSection
            title="Populations served"
            icon={Users}
            isEmpty={org.populationsServed.length === 0}
            emptyMessage={fromRoster ? 'Populations served were not specified in the event roster.' : 'Populations served have not yet been recorded.'}
          >
            <TagList items={org.populationsServed.map(populationLabel)} label="Populations served" />
            {fromRoster && (
              <p className="mt-3 text-sm text-ink-muted">
                As marked on the event roster. A category that is not listed may still be served; it was not marked.
              </p>
            )}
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

          {related.length > 0 && (
            <section className="rounded-md border border-line bg-white p-5" aria-labelledby="related-heading">
              <h2 id="related-heading" className="text-base font-bold text-navy">
                Find related organizations
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Based on shared location, populations served, and reported assistance status. Not a confirmed match.
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {related.slice(0, 7).map((r) => (
                  <li key={r.key}>
                    <Link to={r.to} className="font-semibold text-teal-dark hover:underline">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </Container>
  )
}
