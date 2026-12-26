# Deployment

Cloudflare Pages should use `npm run build` with output directory `dist/`.
Production changes are made by the repository's normal protected-branch review
process; Codex does not deploy or merge automatically.

## Release review

1. Record the candidate SHA and last healthy production deployment ID and SHA.
   Confirm branch protection, required reviews and successful Verify results.
   Review outstanding audit findings and external link warnings.
2. Confirm Pages honors `.node-version` (remove or update older NODE_VERSION overrides) and serves the static files from `dist/`.
   Local verification checks the homepage, sitemap, resume exports and selected
   rules in `_headers`. On an authorized preview, check the homepage on mobile
   and desktop, open both resume downloads and confirm their MIME types.
3. Inspect actual response headers for CSP, frame denial, HSTS, nosniff and
   the canonical CORS origin. CORS does not restrict public downloads.
   Confirm no secrets, private data or source files are served. Check preview
   access with a signed-out browser against the intended access policy.
   Review Pages roles and limit deploy hook access to authorized maintainers.

## Recovery

For a broken release, have the release owner pause automatic rebuilds,
including Weekly Rebuild. In Cloudflare Pages open the project's Deployments,
select the recorded healthy production deployment and choose Rollback.
Repeat the release checks on the restored site and record the incident,
deployment IDs and results. If private information was exposed, restrict
access, revoke exposed credentials and address cached and preview copies.
Rollback alone cannot undo disclosure.

Revert the faulty change through a reviewed PR and rerun verification before
resuming builds. If rollback is unavailable, use that reviewed revert through
the normal release process. Confirm the next deployment stays healthy before
closing the incident.

## Local evidence for issue #9

On the PR 11 base with these checks, `npm run verify` passed all ten tests,
the build and browser/PDF checks. The Cloudflare adapter also emitted
`_worker.js`. The generated `_routes.json` excluded `/`, `/_astro/*`,
`/resume.pdf` and `/resume.json` from worker handling. This verifies local
output only. Hosted routing, permissions, live links and rollback remain
unverified.
