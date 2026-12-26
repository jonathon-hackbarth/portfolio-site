# Verification

npm run verify runs Astro diagnostics, Biome lint on scripts and utilities, schema tests, production build and Puppeteer checks. Screenshots go to .cache. Smoke tests use intercepted local assets at 390 and 1440 pixels, axe, anchor and overflow checks, PDF page count and employment bullet extraction.

Verify runs on PRs, manual dispatch and Mondays. Each build checks dist/resume.json against the validated export. The old Gist is an independent historical copy. No registry token is required.

The existing weekly-rebuild workflow separately triggers production. Do not dispatch it. Never enable LOCAL_ISOLATED_CHROME for CI or untrusted inputs. It disables Chromium sandboxing for trusted local renders on isolated Cloud machines with a broken sandbox helper.
