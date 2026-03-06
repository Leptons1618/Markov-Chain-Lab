# Documentation Hub

This directory is intentionally trimmed to favor current operating docs over milestone snapshots.

## Start Here

1. `docs/ARCHITECTURE_V2.md`
  Current architectural direction and boundaries.
2. `docs/SYSTEM_DESIGN_V2.md`
  Runtime design, contracts, data flow, and reliability expectations.
3. `docs/IMPLEMENTATION_PLAN_V2.md`
  Sequenced implementation plan for the next major iterations.
4. `docs/AI_AGENT_CONTEXT.md`
  Working context and guardrails for coding agents.
5. `docs/agents/WORK_QUEUE.md`
  Active execution backlog and acceptance criteria.

## Supporting Docs

- `docs/FEATURES.md`: product surface and capability reference.
- `docs/ADMIN_SETUP.md`: first-admin bootstrap and RBAC setup.
- `docs/AUTHENTICATION_SETUP.md`: auth configuration and environment notes.
- `docs/TESTING_GUIDE.md`: validation flow and test commands.
- `docs/TROUBLESHOOTING.md`: common setup and runtime issues.
- `docs/SCREENSHOT_GENERATION.md`: screenshot automation workflow.
- `docs/SOURCES.md`: research and learning references.

## Working Rules

- If two docs disagree, the V2 architecture/design docs and the active work queue win.
- Update `docs/agents/WORK_QUEUE.md` and `CHANGELOG.md` whenever a delivered milestone meaningfully changes behavior.
- Avoid adding one-off status reports; fold durable guidance into the maintained docs above.
