import { ArrowRight, MapPin } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { Organization } from '../../types/organization.ts'
import { countyLabel, populationLabel, supportAreaLabel } from '../../data/taxonomies.ts'
import { fallbackDescription } from '../../utils/format.ts'
import { StatusBadges } from '../ui/StatusBadge.tsx'
import { TagList } from '../ui/Tag.tsx'
import { RecordStatusTag } from '../ui/RecordStatusNotice.tsx'

interface OrganizationCardProps {
  organization: Organization
  /** Heading level for the card title so the page keeps a sensible outline. */
  headingLevel?: 'h2' | 'h3'
}

function joinLabels(labels: string[], max = 3): string {
  const shown = labels.slice(0, max)
  const rest = labels.length - shown.length
  return rest > 0 ? `${shown.join(', ')}, +${rest} more` : shown.join(', ')
}

export function OrganizationCard({ organization: org, headingLevel = 'h3' }: OrganizationCardProps) {
  const Heading = headingLevel
  const location = useLocation()
  const profilePath = `/directory/${org.slug}`
  const locationText = org.counties.length > 0 ? org.counties.map(countyLabel).join(' · ') : 'Location not specified'

  return (
    <article className="flex h-full flex-col rounded-md border border-line bg-white p-5 transition-colors hover:border-navy">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <StatusBadges organization={org} />
        <RecordStatusTag status={org.recordStatus} />
      </div>

      <Heading className="mt-3 text-xl font-bold leading-snug text-navy">
        <Link
          to={profilePath}
          state={{ from: `${location.pathname}${location.search}` }}
          className="hover:underline"
        >
          {org.name}
        </Link>
      </Heading>

      <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
        <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          <span className="sr-only">Location: </span>
          {locationText}
        </span>
      </p>

      {org.description ? (
        <p className="mt-3 line-clamp-3 text-base leading-6 text-ink">{org.description}</p>
      ) : (
        <p className="mt-3 text-base leading-6 text-ink-muted">{fallbackDescription(org)}</p>
      )}

      {(org.offeredServices.length > 0 || org.requestedServices.length > 0) && (
        <dl className="mt-4 space-y-2 text-sm">
          {org.offeredServices.length > 0 && (
            <div className="flex gap-2">
              <dt className="shrink-0 font-semibold text-navy">Provides:</dt>
              <dd className="text-ink">{joinLabels(org.offeredServices.map(supportAreaLabel))}</dd>
            </div>
          )}
          {org.requestedServices.length > 0 && (
            <div className="flex gap-2">
              <dt className="shrink-0 font-semibold text-navy">Seeking:</dt>
              <dd className="text-ink">{joinLabels(org.requestedServices.map(supportAreaLabel))}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-4">
        {org.populationsServed.length > 0 ? (
          <TagList items={org.populationsServed.map(populationLabel)} max={3} label={`Populations served by ${org.name}`} />
        ) : (
          <p className="text-sm text-ink-muted">Populations served not specified</p>
        )}
      </div>

      <div className="mt-auto pt-5">
        <Link
          to={profilePath}
          state={{ from: `${location.pathname}${location.search}` }}
          className="inline-flex items-center gap-1.5 font-semibold text-teal-dark hover:underline"
        >
          View profile
          <span className="sr-only">: {org.name}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
