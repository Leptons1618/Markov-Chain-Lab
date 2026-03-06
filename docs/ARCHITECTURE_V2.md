# Architecture V2

## Objective

Evolve the project from a large page-centric UI into a maintainable, testable learning platform with reliable mathematical behavior.

## Chosen Style

Use a **Modular Monolith with Vertical Slices + Ports and Adapters**.

This is preferred over classic MVC because:
- UI interactions are state-heavy and tool-centric, not request-controller centric.
- Domain logic (Markov math, grammar conversion, automata analysis) must be independently testable.
- Future extraction into services remains possible without premature microservices complexity.

## Core Principles

1. Feature-first modules, not file-type sprawl.
2. Domain logic independent from React and browser APIs.
3. Typed contracts at module boundaries.
4. Async side effects isolated in adapters.
5. Deterministic behavior and reproducibility for simulations.

## Target Module Layout

```text
app/
  tools/
    page.tsx                # route composition only

features/
  tools-builder/
    ui/
    state/
    services/
    tests/
  tools-simulation/
    ui/
    state/
    services/
    tests/
  tools-analysis/
    ui/
    services/
    tests/
  tools-grammar/
    ui/
    services/
    tests/

core/
  domain/
    markov/
      entities.ts
      invariants.ts
      algorithms.ts
    automata/
    grammar/
  application/
    use-cases/
  ports/
    storage.ts
    analytics.ts
    clock.ts
  adapters/
    supabase/
    local-storage/
    web-worker/
```

## Layer Responsibilities

1. `Domain`
- Pure functions and invariants.
- No React, no network, no browser globals.

2. `Application`
- Orchestrates domain use cases.
- Handles workflows: import, normalize, analyze, simulate, export.

3. `Adapters`
- Infrastructure details for persistence, telemetry, workers.

4. `UI Features`
- Render and interaction handling.
- Communicate through application APIs, not direct infra calls.

## State Management Strategy

- Keep route-local state for UI controls.
- Introduce explicit feature stores (e.g., Zustand or reducer modules) per slice.
- Use state machines (XState recommended) for complex flows:
  - simulation lifecycle
  - string acceptance animation
  - import/export and validation flow

## Performance Strategy

- Move heavy analysis into Web Workers.
- Use memoized selectors for derived matrices and metrics.
- Virtualize long lists and traces.
- Lazy load non-critical tabs.

## Testing Strategy

1. Domain: deterministic unit + property-based tests.
2. Application: contract tests for ports.
3. UI: integration tests for feature flows.
4. E2E: key journeys and visual regression.

## Migration Strategy

1. Stabilize behavior with tests around current logic.
2. Extract domain functions from `app/tools/page.tsx`.
3. Introduce feature slices one by one.
4. Replace direct calls with use-case interfaces.
5. Decompose route component to orchestration shell.

## Non-Goals (Now)

- Microservices split.
- Event-driven distributed architecture.
- Premature backend decomposition.

This architecture keeps delivery speed while removing the current single-file bottleneck.
