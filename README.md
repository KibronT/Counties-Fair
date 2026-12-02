# Capital Counties Digital Resource Network

A partnership directory for the organizations that took part in the Capital
Counties Digital Resource Fair: nonprofits, government agencies, educational
institutions, and community service providers working on digital inclusion
across Montgomery, Prince George's, and Frederick counties, Maryland. Developed
by the Bizen Foundation so that connections made at the fair can continue
throughout the year.

The core question the site answers: **"Who can help my organization, and who
could my organization help?"**

> **Status:** local real-data preview. The directory is populated from the
> event participant roster and every listing is marked "Imported, not yet
> verified". The roster-derived data file is git-ignored and the site has not
> been deployed; publication requires an explicit decision by Bizen leadership
> (see [Deployment](#deployment-static-hosting)).

## Contents

- [Pages](#pages)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Data modes: demo vs. real-data preview](#data-modes-demo-vs-real-data-preview)
- [Importing the participant roster](#importing-the-participant-roster)
- [Reviewing and approving data (overrides)](#reviewing-and-approving-data-overrides)
- [Public vs. private data](#public-vs-private-data)
- [Directory filters and shareable URLs](#directory-filters-and-shareable-urls)
- [Data model](#data-model)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Deployment (static hosting)](#deployment-static-hosting)
- [Visual design direction](#visual-design-direction)
- [Accessibility notes](#accessibility-notes)

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Homepage: purpose, search, quick searches, live summary figures, how the network works, shareable searches, featured organizations |
| `/directory` | Organization directory: live search, assistance / location / population filters, sorting, result count, shareable URL state |
| `/directory/:slug` | Organization profile: reported assistance status, geography, populations served, verified details when available, approved contact information, related searches |
| `/collaborate` | Collaboration pathways built on roster data, plus possible partnership scenarios |
| `/about` | Origins of the network, where the data comes from, verification and contact policy, limitations |
| anything else | 404 page |

## Tech stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router v7 (`react-router-dom`)
- Lucide React icons
- `exceljs` (dev dependency, importer only) to read the roster workbook
- Local JSON data generated at import time. No backend, database,
  authentication, or external services.

## Getting started

Requires Node.js 22.6 or newer (the importer and tests use Node's built-in
TypeScript support). Node 24 LTS or later is recommended.

```bash
npm install                  # install dependencies
npm run import:participants  # build the directory data from the roster (see below)
npm run dev                  # start the dev server (http://localhost:5173)
npm run build                # type-check and build to dist/
npm run preview              # serve the production build locally
npm test                     # importer unit tests
npm run lint                 # oxlint
npm run typecheck            # tsc only
```

## Data modes: demo vs. real-data preview

`src/data/config.ts` has one setting, `dataMode`:

| Mode | What the site shows | When to use |
| --- | --- | --- |
| `real-preview` (default) | Organizations imported from the roster (`src/data/imported/organizations.json`). No fictional records. | Reviewing the real directory locally; the eventual public site. |
| `demo` | The 16 fictional sample organizations in `src/data/sampleOrganizations.ts`, all labeled "Illustrative example". | Design and testing work when no roster is available. |

The two datasets are never mixed. Override the mode per environment with
`VITE_DATA_MODE=demo` or `VITE_DATA_MODE=real-preview` (for example in a
git-ignored `.env.local`, or inline: `VITE_DATA_MODE=demo npm run dev`).

If real-preview mode is active but the import has not been run, the site builds
and shows a "No data" banner with an empty directory instead of failing.

## Importing the participant roster

### 1. Place the workbook

Copy the roster workbook into `data-import/source/` (git-ignored). The
importer expects:

- worksheet **Participants**;
- 22 columns in this order: `Page, Name, Email, Phone Number, Organization,
  Role, Seeking Assistance, Providing Assistance, Frederick Co., Montgomery Co.,
  Prince George's Co., Throughout MD, Other counties / DC / VA, Low Income,
  Disabilities, Seniors, Youth, ESL, Veterans, Formerly Incarcerated, Rural,
  Review Notes`;
- one row per participant (a person), not per organization.

A CSV export with the same columns also works. The importer validates the
headings and stops with a clear message if they differ.

### 2. Run the importer

```bash
npm run import:participants
# or with an explicit file
npm run import:participants -- data-import/source/Roster.xlsm
```

The workbook is read as spreadsheet data only; macros are never executed and
the file is never modified.

### 3. Read the report

`data-import/output/import-report.md` (private, git-ignored) lists:

- source-level counts compared with the benchmarks in
  `data-import/expected-source-stats.json` (the run fails and does **not**
  write public data if they differ, unless `--allow-stat-mismatch` is passed);
- participant rows held back because the organization name is missing,
  a placeholder such as "N/a", or incomplete;
- potential duplicate or alias names (never merged automatically);
- organizations with several participant records and any conflicting answers;
- every roster review note and every unexpected cell value;
- the full list of published organizations.

### What the importer does

1. Reads every non-empty row and keeps all 22 original values on a private
   participant record keyed by Excel row number.
2. Interprets `Yes`/`No` answers; anything else is left unknown and flagged.
3. Decodes the letter codes **per column**: `F` under *Frederick Co.* means
   Frederick County, `F` under *Formerly Incarcerated* means that population.
   Blank means "not marked" (not "does not serve"). Unexpected values are
   flagged, not guessed.
4. Computes the source-level statistics and compares them with the benchmarks.
5. Groups rows whose organization names are identical (ignoring case and
   spacing), plus any merges approved in the overrides file. Nothing is merged
   on similarity alone. For each organization it combines geography and
   populations and marks it as seeking/providing if **any** representative
   answered Yes, recording conflicting answers in the report.
6. Gives each organization a stable id (`org-<slug of the name>`) and URL slug.
7. Writes the public dataset with organization-level fields only, scans it for
   any unapproved name, email, phone or review note, and refuses to write if
   one is found.
8. Writes the private participant and organization files and the report.

Geographic code mapping: `F` → Frederick County, `M` → Montgomery County,
`P` → Prince George's County, `MD` → Throughout Maryland, `O` → Other
counties / DC / VA. Population code mapping: `L` low-income residents, `D`
people with disabilities, `S` older adults, `Y` youth, `E` English-language
learners, `V` veterans, `F` formerly incarcerated individuals, `R` rural
communities.

Re-running the importer is safe: it regenerates the outputs from the workbook
plus the overrides file, so approved corrections are never lost and ids stay
the same as long as the (corrected) organization name does.

## Reviewing and approving data (overrides)

All human decisions live in `data-import/overrides.json`, which is committed
and must never contain personal contact details itself. The parser never
hard-codes corrections.

| Section | Purpose | Example |
| --- | --- | --- |
| `rows.<excelRow>.organization` | Fix a transcription problem *before* grouping (e.g. resolve "N/a" or a cut-off name). | `"60": { "organization": "Example Org" }` |
| `rows.<excelRow>.contactPubliclyApproved` | Explicitly block a person's details from ever being published. | `"12": { "contactPubliclyApproved": false }` |
| `merges[]` | Declare that several spellings are one organization. Applied only when `approved` is `true`. | `{ "into": "CareerCatchers", "from": ["careercatchers.org"], "approved": true }` |
| `organizations.<id>.name` / `slug` | Correct the display name while keeping the id and URL stable. | `"org-story-t-ara": { "name": "Story Tara" }` |
| `organizations.<id>.description`, `website`, `offeredServices`, `requestedServices`, `providingDetail`, `seekingDetail`, `collaborationInterests` | Add information the organization has supplied or confirmed. Support-area ids are listed in `src/data/taxonomies.ts`. | `"description": "..."` |
| `organizations.<id>.approvedContacts[]` | Publish a representative's details. Reference the Excel row; optionally set `publishName`, `publishRole`, `publishEmail`, `publishPhone` to `false` to narrow what is shown. | `[{ "excelRow": 13, "publishPhone": false }]` |
| `organizations.<id>.recordStatus`, `lastVerifiedAt` | Mark a listing "verified" once the organization has confirmed it. | `"recordStatus": "verified", "lastVerifiedAt": "2026-12-15"` |
| `organizations.<id>.publishRepresentativeCount` | Hide the "N representatives registered" line. | `false` |

Organization ids are listed in the report's "Published organizations" table.
The file ships with the duplicate candidates found in the current roster as
pending (`approved: false`) merge rules and with notes on the two unresolved
rows, so reviewers can flip decisions rather than write them from scratch.

Typical review loop:

1. Run the importer and open the report.
2. Decide each pending merge and unresolved row; edit `overrides.json`.
3. When an organization confirms its listing, add its description/website,
   list approved contacts, and set `recordStatus` to `verified`.
4. Re-run the importer. Check the report shows no "Problems to fix".
5. Start the dev server and check the affected profiles.

## Public vs. private data

The roster contains names, email addresses and phone numbers. Being on the
roster is **not** consent to publication, so the importer keeps two datasets:

| | Public (`src/data/imported/organizations.json`) | Private (`data-import/output/`) |
| --- | --- | --- |
| Contents | Organization name, aliases, assistance status, geography, populations, representative count, record status, plus verified descriptions/services/contacts *only when approved in overrides* | Every participant row with all 22 fields, normalized values, organization relationship, review flags; organizations with all representatives; the report |
| Used by | The website (bundled at build time) | Reviewers only |
| Git | Ignored until Bizen leadership approves publication | Always ignored |

Because the website only ever imports the public file, private values cannot
reach the JavaScript bundle, source maps or static assets. The importer also
scans the public JSON for any unapproved private value before writing it, and
the build can be checked the same way (see Testing).

Also git-ignored: `data-import/source/` and any `*.xlsm`/`*.xlsx` file.

## Directory filters and shareable URLs

All directory state lives in the query string, so any filtered view can be
bookmarked or sent to a colleague:

| Parameter | Values | Example |
| --- | --- | --- |
| `q` | free text (matches names, aliases, locations, populations, verified text) | `?q=frederick` |
| `activity` | `seeking`, `providing`, `both`, `neither` | `?activity=providing` |
| `county` | `montgomery`, `prince-georges`, `frederick`, `statewide`, `other`, `unspecified` | `?county=montgomery` |
| `pop` | comma list of population ids, optionally `unspecified` | `?pop=older-adults,veterans` |
| `area` | comma list of support-area ids (only when verified service data exists) | `?area=digital-literacy` |
| `sort` | `name-asc` (default), `name-desc` | `?sort=name-desc` |
| `intent` | `find-providers`, `find-seekers`, `my-county`, `community`, `both` (shows a contextual note) | `?intent=find-providers` |

Filter semantics: filters from different groups are combined with AND; multiple
selections within Population are combined with OR. "Seeking assistance" and
"Providing assistance" each include organizations marked both; "Neither
indicated" means both answers were No. "Throughout Maryland" is its own
location category and is not folded into county searches, so the roster's
original selections are preserved. `unspecified` matches organizations with
nothing marked in that column.

The **support-area filter is hidden** until at least one organization has
verified services entered through overrides, because the roster does not record
services. The data structure and filter logic are kept for that expansion.

## Data model

See `src/types/organization.ts` (public) and `src/types/participant.ts`
(private). Key points:

- One organization has many participant records (`ParticipantRecord.organizationId`).
- `seekingAssistance` / `providingAssistance` are `true`, `false` or `null`
  (no answer recorded). Organization values are aggregated from participants.
- `counties` and `populationsServed` are empty when nothing was marked.
- `recordStatus` is `verified`, `imported-unverified` or `illustrative-demo`.
  Imported records always start as `imported-unverified`.
- Person-level contact fields are `null` unless approved; `contactPubliclyApproved`
  is `true` only when at least one approved contact exists.
- `aliases` holds approved alternate spellings (searchable, shown on the profile).
- `PublicDataset.meta` carries computed counts (participant rows, organizations,
  unresolved rows) used for the homepage figures. Nothing is hard-coded.

## Project structure

```
src/
  components/
    layout/      SiteHeader, SiteFooter, Layout (data-status banner), Container
    ui/          Button, Tag, StatusBadges, RecordStatus notices, PrototypeBanner, EmptyState, Logo ...
    directory/   SearchField, FilterPanel, FilterGroup, ActiveFilterChips, IntentBanner, OrganizationCard ...
    profile/     ProfileSection, ContactSection
    home/        HeroSearch
  pages/         HomePage, DirectoryPage, OrganizationProfilePage, CollaboratePage, AboutPage, NotFoundPage
  data/
    config.ts                data mode (demo | real-preview), featured organizations
    organizations.ts         loads the dataset for the current mode, computed stats, helpers
    taxonomies.ts            counties, populations, support areas, filter options, labels
    sampleOrganizations.ts   fictional demo records (demo mode only)
    imported/organizations.json  generated public dataset (git-ignored)
  hooks/         useDirectoryFilters (URL-backed), useDebouncedValue, usePageTitle, useScrollToTop
  types/         Organization / PublicDataset, ParticipantRecord, filter types
  utils/         rosterImport (parsing, validation, grouping, privacy check), filtering, urlState, csv, slug, format
  styles/        Tailwind theme
scripts/
  import-participants.ts   CLI: roster workbook -> public + private datasets + report
  roster-import.test.ts    unit tests (node --test)
  postbuild.mjs            copies index.html to 404.html for static-host deep links
data-import/
  source/                    place the workbook here (git-ignored)
  output/                    private datasets and report (git-ignored)
  overrides.json             approved corrections, merges, verified details, contact approvals
  expected-source-stats.json validation benchmarks for the current workbook
  README.md                  short import instructions
```

## Testing

```bash
npm test            # importer unit tests (fictional fixture rows)
npm run typecheck
npm run lint
npm run build
```

Manual checks after an import:

- Homepage figures match the report (organizations, seeking, providing,
  participant records).
- Directory: each location and population filter returns results; "Neither
  indicated" and "Location not specified" are discoverable; filters combine
  with AND; clearing and chips work; a copied URL reopens the same view.
- Profiles open from cards and from direct URLs; back navigation keeps filters.
- No private values in the build: after `npm run build`, search `dist/assets`
  for any email address or phone number from the private file. The only
  addresses present should be the fictional `example.org` ones from the demo
  dataset.

## Deployment (static hosting)

The app is a static single-page application. `npm run build` produces `dist/`
with a `404.html` copy of `index.html` so deep links work on hosts such as
GitHub Pages.

- **GitHub Pages (project site at `https://<user>.github.io/<repo>/`)**: build with
  `VITE_BASE_PATH="/<repo>/" npm run build` and publish `dist/`.
- **Netlify / Vercel / Cloudflare Pages**: build command `npm run build`, output
  directory `dist`. Add an SPA rewrite rule (`/* -> /index.html 200`) if the host
  does not use `404.html`.

Before publishing the real roster:

1. Bizen leadership confirms the organization list may be made public.
2. Resolve pending merges and unresolved rows in `overrides.json`; re-import.
3. Confirm no contact details are published without the organization's approval.
4. Remove `src/data/imported/organizations.json` from `.gitignore` (or build on
   a machine that has run the importer) so the build includes the data.
5. Build and deploy. Deployment has intentionally not been set up and no
   external services are configured.

## Visual design direction

The site follows the conventions of public-service directories rather than a
generic template look (cream or beige backgrounds, italic serif headlines,
widely tracked uppercase labels, clay accents, everything boxed in rounded cards):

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
