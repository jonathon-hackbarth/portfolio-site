# Verification

npm run verify runs Astro diagnostics, Biome lint on scripts and utilities, schema tests, production build and Puppeteer checks. Screenshots go to .cache. Smoke tests use intercepted local assets at 390 and 1440 pixels, axe, anchor and overflow checks, PDF page count and employment bullet extraction.

Verify runs on PRs, manual dispatch and Mondays. The scheduled run also compares the public Gist via npm run check:gist. A mismatch fails intentionally. The initial audit found 3 versus 6 current-role highlights and differences in older roles. Never overwrite before reconciliation and explicit approval. npm run update-registry writes externally and requires GH_GIST_TOKEN.

The existing weekly-rebuild workflow separately triggers production. Do not dispatch it. Never enable LOCAL_ISOLATED_CHROME for CI or untrusted inputs. It disables Chromium sandboxing for trusted local renders on isolated Cloud machines with a broken sandbox helper.
