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

## Résumé-first homepage (#7)

The homepage puts the four downloads before contact links and a single
work section. Its featured result comes from the labor-savings achievement.
The build stops if the amount and unit need review. Personal projects retain
their own descriptions and links, separate from the employer's result.
The portfolio card avoids linking back to itself. Four links use stable IDs.
The experience disclosure keeps the full history in the static HTML. Both
current and legacy achievement fragments open it and highlight the same row.

Browser checks cover download and profile order, mobile menu keys, outcome
targets, legacy fragment reloads, and axe with experience open and closed
in both themes. Keep the export generators and case-study approval checks
independent of these presentation choices.
