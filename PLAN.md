# Public roadmap

## Next handoff

PRs #12–15 and #17 merged before #16. The security branch replaces the
Pages worker with static output. Review the Node version and local Pages
checks before release. Track remaining SVG tooling findings in #18.
Hosted routing and scheduled checks still need confirmation.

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

All four formats now build together. Word and Markdown checks cover job titles, bullets and links. Verify certificate presentation and PDF annotations in follow-up work.
