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

- Tools behavior has been modularized into `core/domain/*` and `features/tools/*`, with `app/tools/page.tsx` acting primarily as orchestration.
- Admin uses server-first RBAC, public first-admin bootstrap lives at `app/setup-admin/page.tsx`, and user settings persist through Supabase.
- The main remaining risk areas are UX consistency, admin workflow polish, and keeping docs aligned with the current architecture instead of older milestone notes.

## Priority Order for Work

1. Correctness before feature expansion.
2. Preserve domain/feature boundaries before expanding route-level UI logic.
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

1. Admin content flows still need browser-level regression coverage beyond type checks.
2. Shared markdown/editor surfaces can regress quickly if preview and authoring modes drift apart.
3. Documentation can become stale unless legacy milestone notes are actively removed instead of merely deprioritized.
4. Large route components remain vulnerable to UX regressions when feature polish is implemented without shared abstractions.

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
