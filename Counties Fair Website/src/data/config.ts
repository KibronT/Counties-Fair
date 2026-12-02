/**
 * Data configuration for the prototype.
 *
 * `includeIllustrativeData` controls whether the fictional sample organizations
 * are shown. Set it to false once verified participant records have been
 * imported, or leave it true while demonstrating the prototype.
 */
export const dataConfig = {
  includeIllustrativeData: true,
  /** Slugs shown in the "Featured organizations" preview on the homepage. */
  featuredSlugs: [
    'chesapeake-ai-learning-initiative',
    'patuxent-senior-resource-center',
    'catoctin-rural-connect',
  ],
} as const
