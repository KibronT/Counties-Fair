# Participant data import

Place the cleaned export of the event registration sheet in this folder as
`participants.csv` (git-ignored), matching the columns in
`participants.template.csv`, then run from the project root:

```bash
npm run import:participants -- data-import/participants.csv
```

Outputs:

- `src/data/imported/organizations.json` — public-safe records used by the site
  (participant emails and phone numbers are omitted).
- `output/organizations.full.json` — the same records with contact details, for
  internal review only. This folder is git-ignored; do not commit or publish it.
- `output/import-report.txt` — warnings about rows that need manual review.

After importing, review each record, correct categories, and set
`recordStatus` to `"verified"` and `contactPubliclyApproved` to `true` only
when the organization has confirmed its listing and contact details.
