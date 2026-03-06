# System Design V2

## Scope

This document defines runtime design for the learning platform with emphasis on the Tools workspace.

## Context (C4 Level 1)

Actors:
- Learner (guest or authenticated)
- Admin (content and examples curation)

External Systems:
- Supabase Auth + Postgres
- Browser localStorage
- Analytics/Error monitoring provider

## Containers (C4 Level 2)

1. `Next.js App`
- Hosts routes, API handlers, server components, and client UI.

2. `Tools Engine` (in-app modules)
- Builder, Simulation, Analysis, Grammar, Import/Export modules.

3. `Persistence Adapter Layer`
- Local storage adapter.
- Supabase adapter.

4. `Worker Runtime`
- Runs CPU-heavy analysis functions off main thread.

## Component Design (C4 Level 3)

### Tools Route Shell
Responsibilities:
- Compose feature panels.
- Route-level error and loading boundaries.
- Dependency injection for adapters.

### Builder Module
- State graph editing.
- Validation badges.
- Transition normalization and constraints.

### Simulation Module
- Step engine.
- Auto-run scheduler.
- Trace and metrics aggregation.

### Analysis Module
- Transition matrix and derived metrics.
- Stationary distribution and convergence diagnostics.
- DFA/NFA recognition diagnostics.

### Grammar Module
- Parse, validate, convert grammar <-> automata where valid.
- Explain unsupported conversions explicitly.

### Persistence Module
- Auto-save snapshots with versioning.
- Merge policy between local and remote.

## Data Contracts

### Chain DTO

```ts
interface ChainDTO {
  version: string
  states: Array<{
    id: string
    name: string
    x: number
    y: number
    isInitial?: boolean
    isFinal?: boolean
    color?: string
  }>
  transitions: Array<{
    id: string
    from: string
    to: string
    probability?: number
    label?: string
  }>
  metadata?: {
    automatonType?: "markov" | "dfa" | "nfa"
    createdAt?: string
    updatedAt?: string
  }
}
```

### Validation Rules

- Markov mode:
  - each transition probability in [0, 1]
  - outgoing probability sum per state is 1.0 +/- epsilon or explicit terminal-state rule
- DFA mode:
  - at most one transition per symbol for each state
- NFA mode:
  - symbol multiplicity allowed

## Reliability and Failure Handling

- Route-level `error.tsx` for tools.
- Graceful fallback if remote persistence fails.
- Partial import recovery with detailed validation errors.
- User-visible diagnostic panel instead of silent console-only errors.

## Observability

- Track key events:
  - import success/failure
  - simulation runs
  - analysis compute time
  - conversion errors
- Capture runtime exceptions with context payload (mode, state counts, transition counts).

## Security Considerations

- Validate imported JSON against schema.
- Keep privileged operations behind authenticated API checks.
- Avoid exposing service-role credentials client-side.

## Quality Gates

A change is releasable only if:
1. Typecheck and lint pass.
2. Domain and integration tests for touched modules pass.
3. Core tools journey e2e passes.
4. Changelog and work queue status are updated.
