# Architecture

At eb2478b Astro prerendered the homepage with the Cloudflare adapter, Tailwind Vite plugin and sitemap. Puppeteer consumed public/resume.json separately. CodeSamples fetched GitHub repositories through a cache. Hardcoded impact text and positional links could drift. Weekly rebuild invoked a Pages hook. Only a separate manual script wrote the Gist.

The foundation branch validates JSON before build, renders its curated projects offline and tests built output. Old cache helpers remain unused. The PDF lists project links to keep space for work history. See PLAN.md for remaining duplication.

Issue #5 moves approved data to content/career.json. Validation creates the JSON Resume export consumed by the PDF, Gist tools and Astro. The site also uses source IDs for links. npm run build and npm run dev regenerate the export.
