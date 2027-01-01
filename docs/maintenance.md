# Maintenance

Monthly maintenance should be limited to reviewing automated dependency and
content PRs, confirming public facts, and checking the generated resume links.
Never bypass a failing validation or silently remove existing accomplishments.

The Monday and manual Verify runs audit the lockfile independently of the
build. High or critical findings fail the audit job. On main at 745b657 the #16 audit
reported 2 critical, 49 high and 13 moderate findings. Astro 7.5.3 removes
the critical AVIF optimization finding. Pinning the Vite major explicitly
keeps Astro and Tailwind on one patched Vite (8.4.6). The Vite critical
finding affected network-exposed dev servers. Keep development local.

The updated lockfile has zero critical, two high and three moderate findings.
The scheduled high-severity gate still fails. #18 tracks SVGO's css-what and
domutils dependency chains, including the indirect Astro report. The build
has no tracked SVG files and Pages runs no optimizer. Review any new SVG
inputs for untrusted content. Check monthly for compatible upstream fixes.
Do not force the suggested downgrade to Astro 5. After dependency changes
review install scripts, run `npm ci`, `npm audit` and `npm run verify`, then
use `npm run preview` to check downloads and missing paths locally.

PR verification resolves homepage fragments and downloads locally. Scheduled
and manual runs also GET distinct external homepage and case-study links with a ten-second
timeout each. To reproduce, run `CHECK_EXTERNAL_LINKS=1 npm run verify`.
Review 403, 429 and 999 warnings in a browser because sites may block bots.
Retry transient failures before changing approved URLs. Check redirected
destinations and external fragments manually. See [release recovery](deployment.md).

## SVG dependency overrides

Astro 7.5.3 installs SVGO 4.1.0. Its declared selector ranges exclude patched
versions. The scoped npm overrides use css-select 7 and css-what 8.1, which
also allow patched domutils 4. These are major upgrades outside SVGO's
declared ranges. The SVG tests exercise Astro's resolved optimizer and its
public `svgoOptimizer()` entry point. Check that only the intended chart point
gets a fill, hover styling remains interactive and XML entities stay escaped.
When upstream supports patched versions, remove the overrides, refresh
the lockfile and run npm ci, npm audit --audit-level=high and npm run verify.
