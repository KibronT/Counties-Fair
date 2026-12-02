# Capital Counties Digital Resource Network — Website Prototype

A working prototype of a partnership directory for nonprofits, government agencies,
educational institutions, and community service providers in Maryland's Capital
Region. It is inspired by the Capital Counties Digital Resource Fair (Maryland,
November 2026) and is designed to help the organizations that met there keep
collaborating throughout the year.

The core question the site answers: **"Who can help my organization, and who
could my organization help?"**

> **Status:** proposed prototype for discussion. Not endorsed by or affiliated
> with any county, the State of Maryland, or the event organizers. All
> organizations currently shown are fictional, clearly labeled "Illustrative
> example".

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Homepage: purpose, two main actions, how the network works, shareable searches, featured organizations |
| `/directory` | Organization Directory: live search, filters, sorting, result count, shareable URL state |
| `/directory/:slug` | Organization profile: what they provide, what they seek, communities served, collaboration areas, approved contact info |
| `/collaborate` | Find Collaboration Opportunities: six guided shortcuts into the directory plus example partnership scenarios |
| `/about` | About the network, why a continuing directory matters, prototype disclaimer |
| anything else | 404 page |

## Tech stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router v7 (`react-router-dom`)
- Lucide React icons
- Local TypeScript/JSON data files. No backend, database, authentication, or external services.

## Getting started

Requires Node.js 22.6 or newer (the import script uses Node's built-in TypeScript
support). Node 24 LTS or later is recommended.

```bash
npm install        # install dependencies
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # type-check and build to dist/
npm run preview    # serve the production build locally
npm run lint       # oxlint
npm run typecheck  # tsc only
```

## Project structure

```
src/
  components/
    layout/      SiteHeader (responsive nav), SiteFooter, Layout, Container
    ui/          Button, Tag, StatusBadges, RecordStatus notices, PrototypeBanner, EmptyState, Logo ...
    directory/   SearchField, FilterPanel, FilterGroup, OrganizationCard, OrganizationGrid, ResultsHeader ...
    profile/     ProfileSection, ContactSection
  pages/         HomePage, DirectoryPage, OrganizationProfilePage, CollaboratePage, AboutPage, NotFoundPage
  data/
    taxonomies.ts            counties, populations, support areas, labels
    sampleOrganizations.ts   fictional demo records (clearly labeled)
    imported/organizations.json  generated from the real participant sheet (starts empty)
    organizations.ts         combines imported + sample data
    config.ts                toggles (e.g. hide sample data)
  hooks/         useDirectoryFilters (URL-backed), useDebouncedValue, usePageTitle, useScrollToTop
  types/         Organization schema, filter types
  utils/         filtering/search, URL state, CSV parser, participant importer, slugs
  styles/        Tailwind theme (brand colors, typography, focus styles)
scripts/
  import-participants.ts   CLI: registration sheet -> organization records
  postbuild.mjs            copies index.html to 404.html for static-host deep links
data-import/
  participants.template.csv  expected columns
  README.md                  import instructions
```

## Directory filters and shareable URLs

All directory state lives in the query string, so any filtered view can be
bookmarked or sent to a colleague:

| Parameter | Values | Example |
| --- | --- | --- |
| `q` | free text | `?q=older%20adults` |
| `activity` | `seeking`, `providing`, `both` | `?activity=providing` |
| `county` | `montgomery`, `prince-georges`, `frederick`, `statewide`, `other` | `?county=montgomery` |
| `pop` | comma list of population ids | `?pop=older-adults,veterans` |
| `area` | comma list of support-area ids | `?area=digital-literacy,computer-training` |
| `sort` | `name-asc` (default), `name-desc` | `?sort=name-desc` |
| `intent` | collaboration shortcut id (shows a contextual note) | `?intent=need-training` |

Example — organizations providing training in Montgomery County:

```
/directory?activity=providing&county=montgomery&area=digital-literacy,computer-training
```

Filter semantics: filters from different groups are combined with AND; multiple
selections within Population or Support area are combined with OR. The support
area filter matches offered services when activity = providing, requested
services when activity = seeking, and either otherwise. "Providing assistance"
and "Seeking assistance" each include organizations that do both.

## Data model

See `src/types/organization.ts`. Key points:

- `recordStatus` is one of `verified`, `imported-unverified`, `illustrative-demo`
  and drives the labels shown on cards and profiles.
- Unknown values are `null` or `[]`; the UI shows neutral "not yet provided"
  messages instead of inventing content.
- Person-level contact details (`contactName`, `email`, `phone`,
  `additionalContacts`) are displayed only when `contactPubliclyApproved === true`.
  Otherwise the profile shows "Public contact information has not yet been
  confirmed." Websites are shown when present.
- An organization can have several contacts, several counties, and can both
  seek and provide assistance.
- Free text from the registration sheet is preserved in `seekingDetail` and
  `providingDetail` alongside the structured category arrays.

## Importing the real participant list

The event registration sheet has one row per person with the columns
`Name, Email, Phone Number, Organization, Role, Seeking Assistance, Providing
Assistance, Location, Clients Served`.

1. Export the cleaned sheet as CSV (or a JSON array of row objects) and save it
   as `data-import/participants.csv`. This path is git-ignored.
2. Run:
   ```bash
   npm run import:participants -- data-import/participants.csv
   ```
3. Review `data-import/output/import-report.txt` for rows that need attention
   (missing organization name, unrecognized location, text that did not map to a
   category).
4. The importer writes `src/data/imported/organizations.json` (public-safe: no
   emails or phone numbers) and `data-import/output/organizations.full.json`
   (with contact details, git-ignored, for internal review only).
5. Review each record. Correct categories, add a description and website when
   the organization supplies them, and set `recordStatus: "verified"` and
   `contactPubliclyApproved: true` only after the organization confirms its
   listing and agrees to publish its contact details.
6. When enough real records are verified, set `includeIllustrativeData: false`
   in `src/data/config.ts` to hide the fictional sample organizations, and
   update `featuredSlugs` to real organizations.

How the importer works (`src/utils/importParticipants.ts`):

- Rows are grouped by a normalized organization name (case, punctuation, and
  suffixes like "Inc." ignored) so one organization appears once even when
  several participants registered. Every participant is kept as a contact.
- `seekingAssistance` / `providingAssistance` become true when the corresponding
  column contains anything other than blank / "N/A" / "None".
- Location text is mapped to county ids by keyword; anything unrecognized is
  classified as "Other MD/DC/VA" and flagged in the report.
- Clients-served and assistance text are mapped to populations and support areas
  by keyword heuristics. These are starting points for human review, which is
  why every imported record is marked `imported-unverified`.
- Rows with no organization name are skipped and listed in the report rather
  than guessed.

Pass `--include-private-contacts` only if you intend to publish participant
emails and phone numbers; by default they never reach the public data file.

## Deployment (static hosting)

The app is a static single-page application. `npm run build` produces `dist/`
with a `404.html` copy of `index.html` so deep links (e.g. `/directory/some-org`)
work on hosts such as GitHub Pages.

- **GitHub Pages (project site at `https://<user>.github.io/<repo>/`)**: build with
  `VITE_BASE_PATH="/<repo>/" npm run build` and publish `dist/`. The router
  reads the base path automatically.
- **Netlify / Vercel / Cloudflare Pages**: build command `npm run build`, output
  directory `dist`. Add an SPA rewrite rule (`/* -> /index.html 200`) if the host
  does not use `404.html`.

Deployment has intentionally not been set up; no external services are
configured.

## What changes when the verified participant data arrives

- Replace the empty `src/data/imported/organizations.json` by running the
  importer, then review and verify records as described above.
- Re-confirm the support-area taxonomy in `src/data/taxonomies.ts` against the
  real data. The current nine categories are a working list; "AI education" and
  "Curriculum development" in particular were included to demonstrate the
  prototype and should be confirmed.
- Obtain each organization's permission before setting `contactPubliclyApproved`.
- Set `includeIllustrativeData` to `false` and update `featuredSlugs`.
- Decide on the network's ownership and name, then update the wordmark text in
  `src/components/ui/Logo.tsx`, the footer, and the About page.

## Visual design direction

The site deliberately avoids the generic "AI-built" look (cream or beige
backgrounds, italic serif headlines, widely tracked uppercase labels, clay or
terracotta accents, everything boxed in rounded cards). Instead it follows the
conventions of public-service directories:

- One dominant color (navy `#123D59`) with teal for interactive elements and a
  single bright blue focus ring. No warm tints anywhere.
- Source Sans 3 throughout, sentence-case labels, strong size and weight
  hierarchy rather than decorative type.
- Boxes only for clickable items (organization cards, collaboration options).
  Informational content uses rules, columns, and whitespace.
- The directory search sits in the homepage hero, so the primary task is one
  step away from the first screen.

Tokens live in `src/styles/index.css`; change them there to re-theme the site.

## Accessibility notes

- Semantic landmarks and heading hierarchy on every page; skip link to main content.
- All filter controls are native radio buttons, checkboxes, and selects with
  visible labels; the mobile filter panel is a button with `aria-expanded`.
- Result counts are announced via a debounced `role="status"` live region.
- Status badges and record-status labels always include text and an icon; no
  information is conveyed by color alone.
- Visible 3px focus indicators on all interactive elements; reduced-motion respected.
- Body text 17px; muted text color meets WCAG AA contrast on white and off-white.
