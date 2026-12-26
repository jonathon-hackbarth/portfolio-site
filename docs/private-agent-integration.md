# Private career-agent integration

The future private repository is the system of record for private career data,
processing, tailoring, and approvals. Its public publisher should emit only the
validated JSON Resume-compatible contract documented in `docs/data-contract.md`.

Recommended flow: generate sanitized candidate data privately, validate it,
approve the exact public payload privately before pushing any branch,
open a pull request updating `content/career.json`, run this repository's checks,
and require Jonathon's approval before merge. No runtime connection, secret, or
private API is needed by this site.
