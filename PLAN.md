# Public roadmap

## Next handoff

Issue #9 now checks built case-study links and destination fragments.
Confirm external reachability in the scheduled run.

PRs #12–15, #17 and #19 merged. Verify and Pages passed on #19.
The #18 branch clears five SVG tooling findings with overrides scoped to SVGO 4.1.0.
Review these overrides when upgrading SVGO. See docs/maintenance.md.
Scheduled Verify ran on December 28 (run 52294270806) and failed.
Confirm the next scheduled result and review branch protection.
The live site check hit a proxy denial and three external fetches failed
from the review environment. Confirm live links, routing, response headers,
performance, access controls and recovery from an authorized network.

[Milestone 1](https://github.com/jonathon-hackbarth/portfolio-site/milestone/1) tracks ownership and review. Check PRs before starting.

- [x] #4 Local foundation, strict contract checks, browser and PDF regression tests, CI definition and templates.
- [ ] Verify hosted checks and scheduled execution after review.
- [x] #5 Stable links, tenure, generated JSON, shared impact text and metadata.
- [x] #5 Retire Gist sync and verify the self-hosted JSON export.
- [ ] #6 After #5, share one document model across DOCX, Markdown, JSON and PDF. Test links, page boundaries, credentials and reading order.
- [ ] #7 Curated projects use JSON. Browser smoke tests cover mobile keyboard navigation, saved light and dark themes, canonical URLs and social images. Check real-world loading performance after release.
- [ ] #8 Build diagram and case study rendering with negative tests for incomplete submissions. Draft privately.
- [ ] #9 Audit dependencies and add external link, release and rollback checks.

Private ingestion, approval, tailoring and career intelligence belong in a separate system. Keep public builds independent.

## Export progress (#6)

All four formats build together. The #6 follow-up checks the approved
certificate name, issuer and year in PDF, Word and Markdown alongside JSON.
Poppler checks PDF link destinations and two-page output. Inspect Word
pagination in the target viewer and check for visual clipping before closure.
Keep #8 open for private evidence review and first approved rendering.
