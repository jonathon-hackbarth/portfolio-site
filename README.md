# Portfolio site

Astro, Tailwind 4 and Cloudflare Pages. Use Node 22.23.4 or newer (see `.node-version`), npm, Chromium (installed by Puppeteer) and Poppler utilities for PDF checks. No API credentials required.

Run `npm ci`, then `npm run verify`. For a system browser set PUPPETEER_SKIP_DOWNLOAD=true during installation and PUPPETEER_EXECUTABLE_PATH to its executable for verification. Use `npm run dev` for local development. Build with `npm run build` into dist.

See [project state](PLAN.md), [automation](docs/automation.md) and [deployment](docs/deployment.md). Treat merging main as a production release.

## License

ISC

Edit `content/career.json` only. See [public schema and generation](docs/data-contract.md).

The build produces /resume.pdf, /resume.docx, /resume.md and /resume.json. Verification requires unzip for Word content and link checks. Word pagination depends on viewer and available fonts.
