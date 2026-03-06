# Agent Work Queue

Status legend: `todo` | `in-progress` | `blocked` | `done`

## Epic A - Correctness and Math Integrity

### A1. Fix analysis recompute staleness
- Status: `done`
- Scope: `app/tools/page.tsx`
- Outcome: analysis updates when probabilities/labels change, not only counts.
- Acceptance Criteria:
  - Changing a transition probability updates convergence panel immediately.
  - Changing DFA/NFA labels updates language analysis immediately.
- Completion Notes:
  - Updated stale dependency arrays to track full `chain.states` and `chain.transitions` references for:
    - automaton auto-detection effect
    - convergence analysis effect
    - language analysis effect

### A2. Fix simulation start-state semantics
- Status: `done`
- Scope: `app/tools/page.tsx`
- Outcome: simulation starts at initial state when one exists.
- Acceptance Criteria:
  - If initial state exists, first simulation state is that node.
  - If none exists, fallback behavior is explicit and documented.
- Completion Notes:
  - `startSimulation` now resolves start state as:
    - first explicit `isInitial === true` state when present
    - otherwise fallback to first state in chain order

### A3. Fix grammar terminal-only production conversion
- Status: `done`
- Scope: `lib/grammar-parser.ts`, tests
- Outcome: terminal-only productions consume terminal correctly without epsilon-acceptance side effect.
- Acceptance Criteria:
  - Unit tests for productions like `A -> a` pass expected automaton behavior.
- Completion Notes:
  - Implemented terminal-only production handling via synthetic final sink state transitions.
  - Added targeted regression tests in `tests/grammar-parser.spec.ts`.
  - Added `playwright.unit.config.ts` to run pure unit-style Playwright specs without starting web server/middleware.
  - Validation run: `npx playwright test tests/grammar-parser.spec.ts -c playwright.unit.config.ts` (3 passed).

### A4. Improve convergence-rate computation reliability
- Status: `done`
- Scope: `lib/markov-analysis.ts`
- Outcome: convergence-rate metric is mathematically defensible or explicitly downgraded.
- Acceptance Criteria:
  - Either robust implementation with tests, or UI label updated to approximation with caveats.
- Completion Notes:
  - Replaced misleading spectral-gap claim with an empirical contraction-based approximation method.
  - Updated UI label to `Convergence Factor (Approx.)`.
  - Added explicit caveat text stating metric is heuristic and not exact spectral gap.

## Epic B - Modularization

### B1. Extract domain layer modules
- Status: `todo`
- Scope: create `core/domain/markov`, `core/domain/automata`, `core/domain/grammar`
- Outcome: pure logic independent from React.

### B2. Split tools route into feature slices
- Status: `todo`
- Scope: `features/tools-*`, `app/tools/page.tsx`
- Outcome: route file acts as orchestrator only.

## Epic C - Quality and Observability

### C1. Add behavior tests for core tool flows
- Status: `todo`
- Scope: unit + integration tests
- Outcome: correctness regressions are caught by CI.

### C2. Add tools error boundary and diagnostics
- Status: `todo`
- Scope: `app/tools/error.tsx` and diagnostics UI
- Outcome: user-facing and developer-facing error clarity.

## Epic D - UX Evolution

### D1. Introduce Learn/Workbench/Validate modes
- Status: `todo`
- Scope: tools UX composition
- Outcome: clearer workflow and intent-driven interaction.

### D2. Add template starter scenarios
- Status: `todo`
- Scope: examples + tool presets
- Outcome: faster concept testing for users.

## Notes for Agents

- Pick one task at a time.
- Open a PR-sized change.
- Update this file status and `CHANGELOG.md` in the same iteration.
