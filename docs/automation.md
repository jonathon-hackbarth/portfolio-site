# Verification

The separate Codex development automation runs Monday, Wednesday and Friday
at 14:00 UTC. It handles one issue or failed check per run with no subagents.
GitHub Actions runs independently. Review the cadence after the implementation
milestones and switch to weekly maintenance when ongoing development ends.

npm run verify runs Astro diagnostics, Biome lint on scripts and utilities, schema tests, production build and Puppeteer checks. Screenshots go to .cache. Smoke tests use intercepted local assets at 390 and 1440 pixels, axe, anchor and overflow checks, PDF page count and employment bullet extraction.

Verify runs on PRs, manual dispatch and Mondays. Each build checks dist/resume.json against the validated export. The old Gist is an independent historical copy. No registry token is required.

The existing weekly-rebuild workflow separately triggers production. Do not dispatch it. Never enable LOCAL_ISOLATED_CHROME for CI or untrusted inputs. It disables Chromium sandboxing for trusted local renders on isolated Cloud machines with a broken sandbox helper.

## Dark résumé contrast (#7)

The browser smoke test runs axe after each saved theme reload at 390 and
1440 pixels. Previously the scan ran only after switching back to light mode.
On the original layout, 14 dark contrast failures fell to zero after the
color adjustment. Light mode passed both widths. A separate dark
check at 320 pixels also passed without horizontal overflow.

| Dark résumé text | Before | After |
| --- | --- | --- |
| Three alternate download links | 4.34:1 | 6.25:1 |
| Role label and four contact links | 4.04:1 | 5.81:1 |
| Six company badges | 3.73:1 | 5.18:1 at 320 and 390 px, 5.31:1 at 1440 px |

The table records the earlier contrast fix. The résumé-first design now
uses one teal accent for links, keyboard focus and the PDF button. Local
Chromium measured 6.43:1 for the light button (#096476 on #faf9f5)
and 10.69:1 for dark (#7bcbd5 on #0a0a0a).
Its links and experience badges are scanned with the history both open
and closed. These are local automated checks of the rendered page.
They do not cover every interactive state or establish full WCAG compliance.
