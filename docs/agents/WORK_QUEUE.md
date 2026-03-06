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
- Status: `done`
- Scope: create `core/domain/markov`, `core/domain/automata`, `core/domain/grammar`
- Outcome: pure logic independent from React.
- Completion Notes:
  - Added canonical shared domain types in `core/domain/types.ts`.
  - Added domain barrel exports for `markov`, `automata`, and `grammar` under `core/domain/`.
  - Updated analysis/conversion libs to consume canonical domain types while preserving existing public imports.
  - Added unit coverage for domain barrel wiring and extracted feature utilities in `tests/tools-modularization.spec.ts`.

### B2. Split tools route into feature slices
- Status: `done`
- Scope: `features/tools-*`, `app/tools/page.tsx`
- Outcome: route file acts as orchestrator only.
- Progress Notes:
  - Extracted reusable feature utilities into `features/tools/lib/` for probability logic, canvas sizing/scaling, and theme-aware state colors.
  - Extracted `SpeedDial` into `features/tools/components/speed-dial.tsx`.
  - Extracted dialog cluster into `features/tools/components/tools-dialogs.tsx`.
  - Extracted derived analysis state/effects into `features/tools/hooks/use-tools-analysis.ts`.
  - Extracted Analyze tab UI into `features/tools/components/analyze-tab.tsx`.
  - Extracted Grammar tab UI into `features/tools/components/grammar-tab.tsx`.
  - Extracted Build tab UI into `features/tools/components/build-tab.tsx`.
  - Extracted Simulate tab UI into `features/tools/components/simulate-tab.tsx`.
  - Extracted canvas view math into `features/tools/lib/workspace-view.ts` with targeted regression coverage.
  - Extracted pointer pan/zoom/drag handling into `features/tools/hooks/use-tools-canvas-interactions.ts`.
  - Extracted workspace shell and canvas frame into `features/tools/components/tools-workspace-shell.tsx` and `features/tools/components/tools-canvas-surface.tsx`.
  - Extracted transition SVG rendering into `features/tools/components/tools-transition-layer.tsx`.
  - Extracted state node and state-edit popover rendering into `features/tools/components/tools-state-layer.tsx`.
  - Reworked the tools sidebar into a sticky tab-first control rail with a dedicated scroll region for the active workspace panel.
  - Added a compact mode switcher variant so workspace context stays visible without pushing the main panels below the fold.
  - Reworked the mobile toolbox into the same tab-first structure used on desktop so active panels stay discoverable on smaller screens.
  - Restored the desktop radial toolbox after repairing duplicated mobile toolbox shell markup.
  - Tightened Build and Analyze panel density to reduce scrolling and surface key information faster.
  - Tightened Simulate and Grammar panels with the same compact summary-card rhythm used in Build and Analyze.
  - Added a new settings hub at `app/settings/page.tsx` with account details, learning preferences, workbench defaults, and instant theme switching.
  - Expanded appearance support with Dawn and Ocean presets plus persisted reduced-motion and density preferences.
  - Added Supabase-backed `user_settings` persistence with default fallback, local cache hydration, and automatic session sync for authenticated users.
  - Enhanced `app/learn/page.tsx` with next-step guidance, daily-goal context, and focus-mode summary cards.
  - Replaced the admin dashboard client fetch cascade with a server-rendered metrics/control-room page and server-side admin check on the dashboard route.
  - Added reusable animated animal loading sprites and swapped them into key learn/admin loading surfaces.
  - Moved admin route protection up to `app/admin/layout.tsx` so the full admin section now uses a server-first RBAC gate instead of relying on post-render client checks.
  - Added a public first-admin bootstrap route at `app/setup-admin/page.tsx` and extracted the reusable `components/admin/admin-setup-guide.tsx` so initial RBAC onboarding still works after hardening `/admin`.
  - Refreshed the product brand system by redesigning the shared logo assets and updating `components/logo.tsx` to use the new lab-style wordmark treatment.
  - Rebuilt `app/about/page.tsx` into a stronger branded narrative page and propagated `LoadingSprite` to about/examples/resources loaders.
  - Extended sprite-based loading states across learn, tools, examples, practice, and key admin detail/list pages so page-level loading behavior is now consistent with the newer loader system.
  - Tightened the About hero against overflow on smaller screens and scaled up the new logo treatment for better brand presence.
  - Reframed `components/markdown-renderer.tsx` as a cleaner reading surface and replaced the cramped lesson-editor live split with explicit write, preview, and split modes in `components/admin/markdown-editor.tsx`.
  - Reworked `app/admin/courses/[courseId]/lessons/[lessonId]/page.tsx` into a cleaner lesson studio with persistent publishing controls, visible stats, and less sidebar clutter.
  - Refreshed the admin courses/examples/practice-questions index pages with stronger summary headers, stats, and search panels.
  - Aligned browser icon metadata to the shared logo icon asset, removed stale milestone-only docs, and fixed the remaining Next 15 route param typing mismatch in `app/api/admin/practice-questions/[id]/route.ts`.
  - Cleared the outstanding project TypeScript blockers uncovered during validation so `pnpm exec tsc --noEmit` now passes.
  - Removed generated Playwright report artifacts from versioned output and ignored them in `.gitignore`.
  - `app/tools/page.tsx` now consumes shared domain types and feature modules instead of owning those utilities inline.
  - Validation run: `pnpm exec playwright test tests/tools-modularization.spec.ts tests/tools-behavior.spec.ts -c playwright.unit.config.ts` (7 passed).

## Epic C - Quality and Observability

### C1. Add behavior tests for core tool flows
- Status: `done`
- Scope: unit + integration tests
- Outcome: correctness regressions are caught by CI.
- Completion Notes:
  - Added targeted unit-style regression coverage in `tests/tools-behavior.spec.ts` for tool mode rules, diagnostics prioritization, and starter template selection.
  - Hardened `tests/tools-modularization.spec.ts` to validate probability distribution invariants without overfitting to a rounding remainder position.
  - Validation run: `pnpm exec playwright test tests/tools-modularization.spec.ts tests/tools-behavior.spec.ts -c playwright.unit.config.ts` (6 passed).

### C2. Add tools error boundary and diagnostics
- Status: `done`
- Scope: `app/tools/error.tsx` and diagnostics UI
- Outcome: user-facing and developer-facing error clarity.
- Completion Notes:
  - Added route-level error boundary in `app/tools/error.tsx`.
  - Added diagnostics model and user-visible diagnostics panel under `features/tools/lib/diagnostics.ts` and `features/tools/components/tools-diagnostics-panel.tsx`.
  - Wired example loading, save/delete/import, grammar conversion, and unhandled runtime failures into the diagnostics surface in `app/tools/page.tsx`.

## Epic D - UX Evolution

### D1. Introduce Learn/Workbench/Validate modes
- Status: `done`
- Scope: tools UX composition
- Outcome: clearer workflow and intent-driven interaction.
- Completion Notes:
  - Added mode behavior rules in `features/tools/lib/behavior.ts`.
  - Added `ToolsModeSwitcher` and wired mode-driven default tabs and emphasis states into `app/tools/page.tsx`.

### D2. Add template starter scenarios
- Status: `done`
- Scope: examples + tool presets
- Outcome: faster concept testing for users.
- Completion Notes:
  - Added starter template catalog in `features/tools/lib/templates.ts`.
  - Added `StarterTemplates` UI and route wiring so templates can be loaded directly into the workbench with auto-fit behavior.

## Notes for Agents

- Pick one task at a time.
- Open a PR-sized change.
- Update this file status and `CHANGELOG.md` in the same iteration.
