# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Changed
- **Deployment**: Migrated from AWS Amplify to Vercel for hosting
  - Removed `amplify.yml` configuration file
  - Updated all deployment documentation to reference Vercel
  - Updated environment variable examples to use Vercel URLs
- **Authentication**: Migrated from password-based admin authentication to Supabase-based authentication
  - Removed `ADMIN_PASSWORD` environment variable (no longer needed)
  - Admin access is now managed through Supabase `admin_users` table
  - Users must authenticate via Supabase (email/password or OAuth) to access admin panel
- **Theme**: Set Dracula theme as default until user selects another theme
- **Documentation**: Updated README.md with current authentication setup instructions
- **Guest Mode**: Enhanced login flow to properly transition from guest mode to authenticated mode
- **Guest Mode Messages**: Shortened guest mode warning messages for better UX

### Fixed
- **Tools Analysis Reactivity**: Fixed stale recomputation triggers in `app/tools/page.tsx`
  - Convergence analysis now recomputes when transition values change (not only counts)
  - Language analysis now recomputes when labels/probabilities change (not only counts)
  - Automaton auto-detection now updates correctly when transition labels change
- **Simulation Start Semantics**: Updated simulation start logic in `app/tools/page.tsx`
  - Simulation now starts from explicit initial state when available
  - Falls back to first state only when no initial state is defined
- **Grammar Conversion Correctness**: Fixed terminal-only production conversion in `lib/grammar-parser.ts`
  - Productions like `A -> a` now create an `a` transition to a synthetic final sink state
  - Removed incorrect behavior that marked source state as final (which implied epsilon acceptance)
- **Convergence Metric Semantics**: Hardened convergence metric in `lib/markov-analysis.ts` and tools UI
  - Replaced misleading spectral-gap framing with empirical contraction approximation
  - Updated UI label to `Convergence Factor (Approx.)`
  - Added user-facing caveat that metric is heuristic and not exact spectral gap

### Added
- Regression tests for terminal-only grammar conversion edge cases in `tests/grammar-parser.spec.ts`
- Unit-style Playwright config for logic tests without app web server (`playwright.unit.config.ts`)

### Removed
- AWS Amplify deployment configuration (`amplify.yml`)
- Password-based admin authentication system
- Outdated security documentation (replaced by `docs/ADMIN_SETUP.md`)
- Redundant content enhancement summary documents

### Added
- Vercel deployment documentation and setup guides
- Supabase authentication integration
- Admin user management via database
- User progress tracking in Supabase
- User designs storage in Supabase database (per-user tool designs)
- Comprehensive admin setup guide (`docs/ADMIN_SETUP.md`)
- Authentication setup guide (`docs/AUTHENTICATION_SETUP.md`)
- Real-time admin privilege monitoring using Supabase Realtime
- Enhanced identity management with user details page, pagination, and admin actions
- Documentation reorganization hub (`docs/README.md`) to separate canonical vs legacy docs
- New architecture blueprint (`docs/ARCHITECTURE_V2.md`) using modular monolith + vertical slices + ports/adapters
- New runtime/system design reference (`docs/SYSTEM_DESIGN_V2.md`)
- New phased implementation plan (`docs/IMPLEMENTATION_PLAN_V2.md`)
- AI agent execution context (`docs/AI_AGENT_CONTEXT.md`)
- AI-agent work planning artifacts:
  - `docs/agents/WORK_QUEUE.md`
  - `docs/agents/TASK_TEMPLATE.md`
  - `docs/agents/ITERATION_CHECKLIST.md`

## [Previous Versions]

Previous changes were not tracked in a changelog format.
