# Public data contract

The canonical public document is `public/resume.json` and follows JSON Resume
where practical (`basics`, `work`, `skills`, `certificates`, and `projects`).

Required fields are `basics.name`, `basics.label`, `basics.summary`,
`basics.url`, and for every work entry: `name`, `position`, `startDate`, and at
least one `highlights` item. Skill groups require `name` and `keywords`.

Only explicitly approved, already-public professional information belongs here.
Do not add private history, compensation, credentials, confidential client data,
or unpublished accomplishments. Schema validation runs before build and every
incoming update must arrive through a reviewed pull request.

Version v1.0.0 is enforced by scripts/schema.ts. Unknown keys fail at every object level. Empty legacy collections must stay empty until explicitly modeled. HTTPS links and ordered work dates are required. Validation cannot prove consent or detect confidential prose. Review before any public push.
