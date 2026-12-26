# Public data contract

The canonical public document is `content/career.json` and follows JSON Resume
where practical (`basics`, `work`, `skills`, `certificates`, and `projects`).

Required fields are `basics.name`, `basics.label`, `basics.summary`,
`basics.url`, and for every work entry: `name`, `position`, `startDate`, and at
least one `highlights` item. Skill groups require `name` and `keywords`.

Only explicitly approved, already-public professional information belongs here.
Do not add private history, compensation, credentials, confidential client data,
or unpublished accomplishments. Schema validation runs before build and every
incoming update must arrive through a reviewed pull request.

Version v1.0.0 is enforced by scripts/schema.ts. Unknown keys fail at every object level. Empty legacy collections must stay empty until explicitly modeled. HTTPS links and ordered work dates are required. Validation cannot prove consent or detect confidential prose. Review before any public push.

The v1 public input extends JSON Resume. Each work highlight contains a unique
slug id, text and optionally an immutable legacy anchor. Preserve both identifiers
during edits and moves. Keep featured IDs referenced by Hero and ImpactHighlights.
The summary contains one {years} placeholder. Whole years are computed from
the union of employment months, excluding end months and capping at the current
UTC month. Set RESUME_AS_OF=YYYY-MM for a reproducible snapshot.

npm run validate:data validates and generates ignored public/resume.json with
plain string highlights. Run again after editing while the dev server runs.
Never edit the generated file. Use /resume.json on the portfolio domain for integrations.
