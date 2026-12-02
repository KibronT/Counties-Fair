import { ExternalLink, Info, Mail, Phone, User } from 'lucide-react'
import type { Organization } from '../../types/organization.ts'

/**
 * Contact information is shown only when `contactPubliclyApproved` is true.
 * Websites are shown whenever present (they are public by nature). When
 * approval is unknown or denied, a neutral notice is displayed instead.
 */
export function ContactSection({ organization: org }: { organization: Organization }) {
  const approved = org.contactPubliclyApproved === true
  const hasPerson = approved && (org.contactName || org.email || org.phone)
  const extraContacts = approved ? org.additionalContacts.filter((c) => c.name || c.email || c.phone) : []

  return (
    <section className="rounded-lg border border-line bg-white p-5 sm:p-6" aria-labelledby="section-contact">
      <h2 id="section-contact" className="flex items-center gap-2 text-lg font-bold text-navy">
        <Mail size={20} className="text-teal-dark" aria-hidden="true" />
        Contact
      </h2>

      <div className="mt-3 space-y-3">
        {org.website && (
          <p>
            <a
              href={org.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-teal-dark hover:underline break-all"
            >
              {org.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              <ExternalLink size={16} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        )}

        {hasPerson && (
          <dl className="space-y-2">
            {org.contactName && (
              <div className="flex items-start gap-2">
                <dt className="sr-only">Contact</dt>
                <User size={18} className="mt-0.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <dd>
                  <span className="font-semibold text-ink">{org.contactName}</span>
                  {org.contactRole && <span className="text-ink-muted"> · {org.contactRole}</span>}
                </dd>
              </div>
            )}
            {org.email && (
              <div className="flex items-start gap-2">
                <dt className="sr-only">Email</dt>
                <Mail size={18} className="mt-0.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <dd>
                  <a href={`mailto:${org.email}`} className="text-teal-dark hover:underline break-all">
                    {org.email}
                  </a>
                </dd>
              </div>
            )}
            {org.phone && (
              <div className="flex items-start gap-2">
                <dt className="sr-only">Phone</dt>
                <Phone size={18} className="mt-0.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <dd>
                  <a href={`tel:${org.phone.replace(/[^\d+]/g, '')}`} className="text-teal-dark hover:underline">
                    {org.phone}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}

        {extraContacts.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-navy">Additional contacts</h3>
            <ul className="mt-1 space-y-1 text-sm">
              {extraContacts.map((c, i) => (
                <li key={`${c.name ?? 'contact'}-${i}`}>
                  {c.name && <span className="font-semibold">{c.name}</span>}
                  {c.role && <span className="text-ink-muted"> · {c.role}</span>}
                  {c.email && (
                    <>
                      {' · '}
                      <a href={`mailto:${c.email}`} className="text-teal-dark hover:underline break-all">
                        {c.email}
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {!hasPerson && (
          <p className="flex items-start gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink">
            <Info size={18} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
            <span>Public contact information has not yet been confirmed.</span>
          </p>
        )}
      </div>
    </section>
  )
}
