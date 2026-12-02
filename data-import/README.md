# Participant roster import

Short version; the project README has the full guide.

1. Copy the roster workbook (`.xlsm`/`.xlsx`, worksheet "Participants", 22
   columns) into `source/`. That folder is git-ignored.
2. From the project root run `npm run import:participants`.
3. Read `output/import-report.md` (private). Decide pending merges and
   unresolved rows in `overrides.json`, then re-run.

Files in this folder:

- `source/` — the workbook(s). Never committed.
- `output/` — `participants.private.json`, `organizations.private.json`,
  `import-report.md`. Contain personal contact details. Never committed.
- `overrides.json` — approved corrections, merges, verified descriptions and
  services, contact publication approvals, record statuses. Committed; must not
  contain personal contact details.
- `expected-source-stats.json` — validation benchmarks for the current workbook.
  Update when the roster changes.
- `participants.template.csv` — the expected column headings, for CSV exports.
