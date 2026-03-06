# Iteration Checklist

Use this checklist for every implementation iteration.

## Before Coding

- [ ] Read `docs/AI_AGENT_CONTEXT.md`
- [ ] Confirm target task in `docs/agents/WORK_QUEUE.md`
- [ ] Confirm acceptance criteria and scope boundaries

## During Coding

- [ ] Keep changes limited to one task
- [ ] Add/adjust tests for behavior changes
- [ ] Preserve compatibility of import/export contracts unless explicitly planned

## Before Marking Done

- [ ] Lint/type checks pass
- [ ] Relevant tests pass
- [ ] Manual sanity check for touched workflows
- [ ] Work queue status updated
- [ ] Changelog entry added under `Unreleased`

## Release Hygiene

- [ ] No debug logs left unintentionally
- [ ] No dead code introduced
- [ ] Errors are user-visible where needed
- [ ] Legacy docs updated if made obsolete
