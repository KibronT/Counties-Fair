# Capital Counties Digital Resource Network

A directory of the organizations that took part in the Capital Counties
Digital Resource Fair, built so they can keep finding partners across
Montgomery, Prince George's, and Frederick counties. Developed by the Bizen
Foundation.

The site is plain HTML, CSS, and JavaScript. There is nothing to install and
nothing to build. GitHub Pages publishes the `main` branch exactly as it is.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: search, quick searches, live figures, how it works, featured organizations |
| `directory.html` | Directory: live search, filters (assistance status, location, population), sort, shareable URLs |
| `organization.html?org=slug` | Organization profile |
| `collaborate.html` | Collaboration pathways and possible partnership scenarios |
| `about.html` | About the network, where the data comes from, confidentiality, limitations |
| `404.html` | Shown by GitHub Pages for unknown addresses |

Shared pieces: `styles.css` (all styling), `js/common.js` (header, footer,
filtering, cards), one small script per page in `js/`, and the data in
`data/organizations.js`.

## Run it locally

Open `index.html` in a browser, or use the Live Server extension in VS Code
("Go Live"). Both work because every link is relative and the data is a plain
script file.

## Publish

Push to `main`. GitHub Pages is set to serve the `main` branch from the root,
so the live site updates within a minute or two at
https://kibront.github.io/Counties-Fair/.

## Update the directory from the spreadsheet

The roster workbook is never committed. To refresh the data:

1. In Excel, open the workbook, select the **Participants** sheet, and save it
   as **CSV UTF-8** into `data-private/participants.csv` (the folder is
   git-ignored).
2. Run, from the project folder (needs Node.js 18 or newer):
   ```bash
   node tools/import-roster.mjs data-private/participants.csv
   ```
3. Read `data-private/import-report.md`. It checks the row counts against
   `tools/expected-source-stats.json`, lists rows that could not be matched to
   an organization, possible duplicate names, and conflicting answers.
4. Commit the regenerated `data/organizations.js` and push.

What the importer does: reads every row, decodes the letter codes per column
(`F` under *Frederick Co.* is a county, `F` under *Formerly Incarcerated* is a
population), groups rows with identical organization names, marks an
organization as seeking or providing if any representative said yes, and
writes organization-level data only. It refuses to write the public file if
any name, email, phone number, or review note would end up in it.

### Approving corrections

Human decisions live in `tools/overrides.json`:

- `rows.<excelRow>.organization` fixes a transcription problem before grouping
  (for example the row recorded as "N/a").
- `merges` lists spellings that belong to one organization. A merge is applied
  only when `approved` is `true`. The file ships with the likely duplicates
  from the current roster set to `false` so a reviewer can flip them.
- `organizations.<id>` adds a verified `description`, `website`, a corrected
  display `name`, and `verified: true` once the organization has confirmed its
  listing. Ids are listed in the import report.

Re-running the importer applies these every time, so nothing is lost.

## Confidentiality

Representative names, email addresses, and phone numbers are never published.
The public data file holds only organization names, assistance status,
counties, populations served, representative counts, and record status. The
private files under `data-private/` and any spreadsheet are git-ignored.

## Design

Colors follow the fair logo in `assets/`: blue carries the page, teal marks
providing and verified, orange is the accent for calls to action and seeking
(orange is never used as small text on white), Source Sans 3, sentence case, boxes reserved for clickable
items, a single bright focus ring, and layouts that work from phone width up.
All tokens are at the top of `styles.css`.
