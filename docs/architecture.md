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

The home link uses the original single-frame `public/me-image.webp` directly.
Its short hover and keyboard focus zoom runs only with motion enabled.
The single reading column leads with the PDF. Native disclosures reveal
other formats, more work and projects, and the full experience and skills.
All content is present in the static HTML. Three equal examples link to the Terraform workflow, Copilot pilot and Jira workflow.
The build stops if any linked achievement is missing. The personal projects keep their own descriptions, tags and links.
The portfolio entry avoids linking back to the current page.

Three featured links and the leadership link inside More work and projects
use stable achievement IDs. Both current and legacy achievement fragments
open the history panel. The script highlights the matching row and moves
focus there. The project fragment remains inside its native disclosure.

Browser checks cover the first phone viewport, skip link, keyboard controls,
download and profile order, all four evidence links, legacy fragment reloads,
and axe with disclosures open and closed in both themes. With scripting off,
checks exercise all three disclosures and compare every achievement and
legacy anchor to the approved source. The PDF and Word exports place skills before the two most recent roles,
then start earlier experience on page two. Word uses native lists, headings
and right-aligned date tabs. Check pagination in Word when editing content.
