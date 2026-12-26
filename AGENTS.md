# Codex project context

This is Jonathon Hackbarth's public Astro portfolio. Treat `content/career.json`
as the sole approved public professional-data source. Preserve verified facts;
never invent accomplishments or expose private career information.

Before changes, run `npm run validate:data`; before handoff, run `npm run build`.
Use strict TypeScript, accessible semantic HTML, deterministic builds, and PR
review for public-data changes. Do not deploy or merge production changes.

See `docs/architecture.md`, `docs/data-contract.md`, and `PLAN.md` for the
current boundaries and continuation work.

Read PLAN.md, inspect status, recent commits, milestone 1 and open PRs.
Preserve local changes. Pick one independent issue on a feature branch.
Keep dependencies locked and use semantic, responsive markup.
Add regression tests and run npm run verify. Investigate failures without
disabling checks. Update docs and report exact evidence and blockers.
Only push reviewed public-safe code. Never publish drafts even on branches.
Never trigger deployment, Gist writes, paid services or merges.
