# Documentation Hub

This directory contains both canonical documents (active source of truth) and legacy historical notes.

## Canonical (Use These First)

1. `docs/ARCHITECTURE_V2.md`
- Target architecture for the next implementation cycle.
- Replaces architecture guidance spread across older docs.

2. `docs/SYSTEM_DESIGN_V2.md`
- End-to-end system design, module boundaries, data flow, observability, and quality gates.

3. `docs/IMPLEMENTATION_PLAN_V2.md`
- Sequenced rollout plan with dependency order.

4. `docs/AI_AGENT_CONTEXT.md`
- Execution context and operating contract for coding agents.

5. `docs/agents/WORK_QUEUE.md`
- Prioritized task queue with acceptance criteria.

6. `docs/agents/TASK_TEMPLATE.md`
- Standard task spec template for agent-ready work items.

7. `docs/agents/ITERATION_CHECKLIST.md`
- Done criteria and release hygiene checklist for each iteration.

## Legacy / Historical Docs

The files below are retained for historical context but are no longer canonical design references:
- `docs/ARCHITECTURE.md`
- `docs/GAPS.md`
- `docs/TOOLS_ENHANCEMENT_PLAN.md`
- `docs/TOOLS_IMPROVEMENTS.md`
- `docs/FIXES_SUMMARY.md`
- `docs/ALIGNMENT_AND_LOOP_FIXES.md`
- `docs/RESPONSIVE_AND_GRAMMAR_IMPROVEMENTS.md`
- `docs/GRAMMAR_IMPLEMENTATION.md`
- `docs/GRAMMAR_PHASE2_COMPLETE.md`
- `docs/GRAMMAR_FEATURE_PLAN.md`

## Documentation Rules

- When conflicts exist, V2 docs take precedence.
- New implementation decisions must update:
  - `docs/ARCHITECTURE_V2.md` if architecture-level.
  - `docs/SYSTEM_DESIGN_V2.md` if flow/interface-level.
  - `docs/agents/WORK_QUEUE.md` and `CHANGELOG.md` for delivery tracking.
- Keep docs concise and execution-oriented.
