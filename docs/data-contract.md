# Public data contract

The canonical public document is `content/career.json` and follows JSON Resume
where practical (`basics`, `work`, `skills`, `certificates`, and `projects`).

Required fields are `basics.name`, `basics.label`, `basics.summary`,
`basics.url`, and for every work entry: `name`, `position`, `startDate`, and at
least one `highlights` item. Skill groups require `name` and `keywords`.

Set `meta.lastModified` to the date of the latest approved résumé content
change, using `YYYY-MM-DDT00:00:00`. Keep that date on rebuilds and
formatting-only updates.

Only explicitly approved, already-public professional information belongs here.
Do not add private history, compensation, credentials, confidential client data,
or unpublished accomplishments. Schema validation runs before build and every
incoming update must arrive through a reviewed pull request.

Version v1.0.0 is enforced by scripts/schema.ts. Unknown keys fail at every object level. Empty legacy collections must stay empty until explicitly modeled. HTTPS links and ordered work dates are required. Validation cannot prove consent or detect confidential prose. Review before any public push.

The v1 public input extends JSON Resume. Each work highlight contains a unique
slug id, text and optionally an immutable legacy anchor. Preserve both identifiers
during edits and moves. Keep featured IDs referenced by Work.astro.
The summary contains one {years} placeholder. Whole years are computed from
the union of employment months, excluding end months and capping at the current
UTC month. Set RESUME_AS_OF=YYYY-MM for a reproducible snapshot.

npm run validate:data validates and generates ignored public/resume.json with
plain string highlights and parallel `highlightIds` in source order. Markdown
includes the same full history with stable evidence links. Skill groups contain
names and keywords without self-assessed levels.

PDF and Word share `printSkills` and each role’s ordered `print` array. Each
row names one or more unique same-role highlight IDs in `ids`. Without `text`
a single source highlight is reused verbatim. A merge must supply reviewed
`text`. An empty array keeps the role header only. These print fields are
excluded from the full JSON export. Review changes to each source claim
against its condensed wording before release.

Run again after editing while the dev server runs.
Never edit the generated file. Use /resume.json on the portfolio domain for integrations.

## Architecture case studies

Keep drafts outside this repository. After public review, an optional
`caseStudies` array in the canonical document drives homepage links and static
`/case-studies/{slug}/` pages. Each entry requires `status` equal to `approved`,
a unique lowercase hyphenated slug, a plain-text title and `steps` containing
at least two distinct canonical work highlight IDs. The ordered flow diagram
uses the original highlight text and links back to each résumé anchor.
Review the title and the relationship implied by every arrow independently.
Validation checks references but cannot establish causality or consent.

Invalid entries fail the whole build. An absent or empty array creates no
links or pages. The résumé export omits the collection. Run
`node_modules/.bin/tsx --test scripts/case-studies.test.ts` for route and
exclusion checks, then `npm run verify`. Review rendered diagrams when the
first approved submission arrives.
