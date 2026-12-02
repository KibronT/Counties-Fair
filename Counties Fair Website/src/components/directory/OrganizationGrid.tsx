import type { Organization } from '../../types/organization.ts'
import { OrganizationCard } from './OrganizationCard.tsx'

interface OrganizationGridProps {
  organizations: Organization[]
  headingLevel?: 'h2' | 'h3'
  columns?: 2 | 3
}

export function OrganizationGrid({ organizations, headingLevel = 'h3', columns = 2 }: OrganizationGridProps) {
  const cols = columns === 3 ? 'md:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2'
  return (
    <ul className={`grid grid-cols-1 gap-4 ${cols}`}>
      {organizations.map((org) => (
        <li key={org.id} className="min-w-0">
          <OrganizationCard organization={org} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}
