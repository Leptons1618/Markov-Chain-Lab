# AI Agent Context

## Purpose

Provide stable execution context so AI agents can deliver changes incrementally without breaking system direction.

## Canonical References

Always read these first:
1. `docs/ARCHITECTURE_V2.md`
2. `docs/SYSTEM_DESIGN_V2.md`
3. `docs/IMPLEMENTATION_PLAN_V2.md`
4. `docs/agents/WORK_QUEUE.md`

## Current Reality Snapshot

- Tools experience is implemented in a large single route file (`app/tools/page.tsx`).
- Core analysis and conversion logic exists in `lib/` but has semantic correctness risks.
- Tests exist mainly for layout and screenshots; deep behavior tests are limited.

## Priority Order for Work

1. Correctness before feature expansion.
2. Extract logic into domain modules before visual redesign.
3. Add tests for every bug fix.
4. Only then expand features and integrations.

## Agent Operating Contract

For every task:
1. State assumptions and target files.
2. Implement minimal safe delta.
3. Run validation (typecheck/lint/tests relevant to changed scope).
4. Update `docs/agents/WORK_QUEUE.md` task status.
5. Add entry to `CHANGELOG.md` under `Unreleased`.

## Definition of Done

A task is done only if:
- Acceptance criteria in work queue item are met.
- Code compiles and relevant tests pass.
- Docs and changelog are updated.

## Risk Register (Immediate)

1. Analysis recomputation staleness due shallow dependencies.
2. Grammar conversion edge-case correctness.
3. Simulation semantics mismatch with initial-state expectations.
4. Over-coupled UI/logic increasing regression risk.

## Architectural Guardrails

- Do not add new heavy logic in route components.
- Prefer pure functions for domain calculations.
- Use typed interfaces for data crossing feature boundaries.
- Use explicit error messages, avoid silent catch-only behavior.

## Suggested Commands

```bash
pnpm lint
pnpm test
pnpm build
```

Run targeted tests when possible before full suite.
