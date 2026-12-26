# Architecture

At eb2478b Astro prerendered the homepage with the Cloudflare adapter, Tailwind Vite plugin and sitemap. Puppeteer consumed public/resume.json separately. CodeSamples fetched GitHub repositories through a cache. Hardcoded impact text and positional links could drift. Weekly rebuild invoked a Pages hook. Only a separate manual script wrote the Gist.

The foundation branch validates JSON before build, renders its curated projects offline and tests built output. Old cache helpers remain unused. The PDF lists project links to keep space for work history. See PLAN.md for remaining duplication.

Issue #5 moves approved data to content/career.json. Validation creates the JSON Resume export consumed by the PDF and Astro. The site also uses source IDs for links. npm run build and npm run dev regenerate the export.

## Static Pages build (#16)

Astro 7 renders the homepage and approved case study paths at build time.
Cloudflare Pages serves `dist/` directly. The site needs no server routes,
session bindings or adapter. Wrangler runs the local Pages preview only.
Keep `public/404.html` so Pages returns a 404 for unknown paths instead of
serving the homepage as a single-page app. Revisit hosting before adding
any on-demand routes.
