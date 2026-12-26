# Codex project context

This is Jonathon Hackbarth's public Astro portfolio. Treat `content/career.json`
as the sole approved public professional-data source. Preserve verified facts;
never invent accomplishments or expose private career information.

Before changes, run `npm run validate:data`. Verification includes the build.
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

## Usage efficiency

- Use one agent. Spawn subagents only with explicit permission for the current task.
- Prefer medium reasoning when configurable for routine work. Reserve higher
  effort for complex debugging, architecture and security reviews.
- Inspect relevant files and concise diffs. Limit logs to actionable diagnostics.
- Reuse verified results for unchanged inputs. Prefer scripts and CI for repeatable work.
- Batch related edits and run focused tests during development. Run the full
  verification once before handoff. Preserve every quality and security gate.
- Check CI once. Avoid polling unless explicitly asked to monitor.
- Scheduled runs handle at most one focused issue or failure. Exit early if
  blocked or idle. Never duplicate an existing PR.
- Keep updates brief. Record decisions, remaining risks and the next action in
  project docs so a fresh milestone chat can start without the previous transcript.

## Pull request descriptions

Use the repository PR template even when opening a PR through an API or CLI.
Lead with the decision Jonathon is making and why it matters in plain language.
Give a concrete example when helpful. Distinguish automatic effects of merging
from manual steps and future capabilities. State data, release and cost impact,
verification results, remaining risks and follow-ups. Keep examples public-safe.
