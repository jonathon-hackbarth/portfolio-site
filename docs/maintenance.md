# Maintenance

Monthly maintenance should be limited to reviewing automated dependency and
content PRs, confirming public facts, and checking the generated resume links.
Never bypass a failing validation or silently remove existing accomplishments.

The Monday and manual Verify runs audit the lockfile independently of the
build. High or critical findings fail the audit job. At base c6ec709,
`npm audit` reported 2 critical (Astro and transitive Vite), 33 high and
5 moderate findings. Review advisory ranges and build, development server
and runtime exposure separately. Keep development servers private. Prioritize
Astro and Vite remediation in a dedicated PR, inspect lockfile and install
script changes, then rerun `npm ci`, `npm audit` and `npm run verify`.
Avoid forced upgrades. Review outdated direct dependencies monthly with
`npm outdated` and record deferred risks and owners in the tracking issue.

PR verification resolves homepage fragments and downloads locally. Scheduled
and manual runs also GET distinct external homepage links with a ten-second
timeout each. To reproduce, run `CHECK_EXTERNAL_LINKS=1 npm run verify`.
Review 403, 429 and 999 warnings in a browser because sites may block bots.
Retry transient failures before changing approved URLs. Check redirected
destinations and external fragments manually. See [release recovery](deployment.md).
