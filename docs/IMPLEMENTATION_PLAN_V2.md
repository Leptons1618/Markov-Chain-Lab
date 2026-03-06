# Implementation Plan V2

## Goal

Execute architecture and quality improvements in safe, reviewable iterations.

## Phase 0 - Baseline and Safety Nets

1. Add characterization tests for current tools behavior.
2. Add schema validation tests for import/export payloads.
3. Freeze current behavior signatures for simulation and analysis outputs.

Exit Criteria:
- Baseline tests are green in CI.

## Phase 1 - Correctness Fixes

1. Fix stale dependency issues in analysis recomputation.
2. Fix simulation start-state semantics (prefer initial state).
3. Fix grammar terminal-only production conversion behavior.
4. Tighten DFA/NFA analysis semantics and examples generation.

Exit Criteria:
- Known high-severity logic issues are resolved with tests.

## Phase 2 - Modularization

1. Split `app/tools/page.tsx` into feature slices.
2. Extract domain functions under `core/domain`.
3. Introduce application use-cases for each major workflow.

Exit Criteria:
- Route shell delegates logic to feature modules.
- Domain layer is React-independent.

## Phase 3 - Performance and UX

1. Move heavy analysis to web worker.
2. Add progressive panel loading.
3. Introduce Learn/Workbench/Validate tool modes.
4. Add guided templates for common concept checks.

Exit Criteria:
- Noticeable main-thread reduction.
- Improved task completion flow for users.

## Phase 4 - Reliability and Observability

1. Add route error boundaries and telemetry hooks.
2. Add failure diagnostics panel for users.
3. Add analytics events for key interactions.

Exit Criteria:
- Crash/error events are traceable with context.

## Phase 5 - Optional Sketch Layer

1. Evaluate Excalidraw sketch tab for pre-model ideation.
2. Support sketch-to-chain assisted mapping.

Exit Criteria:
- Prototype validated for educational value without disrupting core workflows.

## Delivery Cadence

- Each phase should be broken into 1-3 PRs.
- Every PR must update:
  - `docs/agents/WORK_QUEUE.md`
  - `CHANGELOG.md`

## Tracking

Use `docs/agents/WORK_QUEUE.md` as source of truth for active tasks.
