// Static, reviewed display copy only. Never load records or feed résumé exports.
export const project = {
  path: "/case-studies/career-operations-agent/",
  name: "Career Operations Agent",
  teaser: "An approval-gated AI workflow for maintaining professional materials. Specialist agents assess updates, engineering agents prepare changes, and verified releases follow human approval.",
  status: "Personal project · Pilot in progress",
  title: "Building an approval-gated Career Operations Agent",
  introduction: [
    "Keeping professional materials current is repetitive, but credibility matters more than automation. I designed a workflow that turns new accomplishments into reviewed, traceable updates without giving agents unrestricted publishing access.",
    "The pilot combines a coordinating agent, specialist reviewers, an engineering agent and structured career information. I separated evidence capture, editorial review, authorized publication and verification so the system can do useful work while I retain control of professional claims.",
  ],
  release: [
    "Captured an accomplishment and refined it through specialist review.",
    "Approved the exact content before delegating engineering.",
    "Used a coding agent to prepare a focused pull request.",
    "Validated 36 résumé highlights across generated formats, with 22 local tests passing.",
    "Separately approved publication and confirmed the revised content on the live website and its PDF, Word, Markdown and JSON exports.",
  ],
  evidence: "https://github.com/jonathon-hackbarth/portfolio-site/pull/26",
  steps: [
    "Career update",
    "Structured draft and specialist review",
    "Human content approval",
    "Engineering agent and scoped pull request",
    "Automated checks and preview",
    "Human release approval",
    "Deploy and verify",
    "Recurring maintenance checks",
  ],
  testing: "Synthetic rehearsals used fictional data to test guarded updates, version conflicts and rejected replays. These demonstrate the intended controls, not production-wide reliability.",
  measures: [
    ["Authorization:", "Every published career change traces to explicit approval."],
    ["Reliability:", "Every accepted update passes checks and live verification or is reported as incomplete."],
    ["Efficiency:", "Target less than 15 minutes of monthly owner involvement after setup."],
  ],
  limits: "The first real release workflow is demonstrated. Long-term reliability, time savings and cross-platform portability remain to be measured. Native Microsoft Word rendering and raw JSON byte parity were not independently verified. LinkedIn profile updates are not automated.",
} as const;
