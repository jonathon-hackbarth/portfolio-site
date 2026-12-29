# Personal project display

The static project module supplies only reviewed page copy. It has no ingestion interface.
Keep it separate from career data, work diagrams and résumé generators. The homepage
links three concise rows to the complete career record. Its single project callout
retains the code-samples bookmark and is hidden in print. Older projects remain in
the structured data and exports. The more-work bookmark opens the full history.
The numbered workflow links
failed checks back to specialist review. The shared masthead returns to the portfolio.

Run `npm run verify`, then `npx --no-install tsx scripts/project-preview.ts`.
The latter tests the built route from the homepage using local request interception.
Review copy before changing the normalized text digests. Screenshots stay in .cache.
The static build includes this route and sitemap entry. Keep the build local until
separate publication approval and repeat verification against the final base.
