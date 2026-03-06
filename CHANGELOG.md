# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Changed
- **Tools Modularization**: Started Epic B cleanup for the tools workbench
  - Added canonical domain types in `core/domain/types.ts`
  - Added domain barrel exports in `core/domain/markov`, `core/domain/automata`, and `core/domain/grammar`
  - Updated `lib/markov-analysis.ts`, `lib/language-analysis.ts`, `lib/text-generation.ts`, and `lib/grammar-conversion.ts` to use shared domain types
  - Extracted tools feature helpers into `features/tools/lib/` for probability math, canvas scaling, and theme-aware colors
  - Extracted `SpeedDial` and tools dialogs into dedicated feature components
  - Extracted tools derived analysis logic into `features/tools/hooks/use-tools-analysis.ts`
  - Extracted Analyze and Grammar tab UI into dedicated feature components
  - Extracted Build and Simulate tab UI into dedicated feature components
  - Extracted workspace view math into `features/tools/lib/workspace-view.ts`
  - Extracted canvas pointer interactions into `features/tools/hooks/use-tools-canvas-interactions.ts`
  - Extracted workspace shell and canvas surface wrappers into dedicated feature components
  - Extracted transition SVG rendering and state node/popover rendering into dedicated canvas feature components
  - Reworked the tools sidebar into a sticky tab-first layout with a separate assist section so Build, Simulate, Analyze, and Grammar stay immediately accessible
  - Added a compact workspace mode switcher to reduce visual weight while keeping context visible
  - Reworked the mobile toolbox into a matching tab-first control deck with separate quick actions
  - Restored the desktop radial toolbox after repairing duplicated workspace-shell toolbox markup
  - Tightened Build and Analyze panels with denser summaries and smaller helper surfaces to reduce vertical sprawl
  - Tightened Simulate and Grammar panels with compact overview cards so they match the newer workspace hierarchy
  - Added a dedicated settings hub with account details, learning preferences, workbench defaults, and instant appearance controls
  - Expanded appearance controls with new Dawn and Ocean color presets plus persisted density and reduced-motion preferences
  - Moved learner settings from local-only storage to per-user Supabase persistence with default fallback, local cache hydration, and automatic session sync
  - Enhanced the Learn experience with a clearer course header that surfaces the next lesson, session-length guidance, and saved focus-mode context
  - Rebuilt the admin dashboard as a server-rendered control room with direct content metrics and recent lesson activity instead of client-after-mount fetch chains
  - Added animated animal loading sprites for key learner and admin loading states, replacing the most visible generic spinners with a reusable witty loader component
  - Hardened the rest of the admin section through the shared admin layout so all `/admin` pages now pass through a server-first admin gate before rendering
  - Added a public `/setup-admin` bootstrap route and a shared `AdminSetupGuide` component so the first administrator can still be promoted safely after the admin area moved behind a server-first gate
  - Refreshed the application brand assets with a warmer lab-style logo system across `public/logo.svg` and `public/logo-icon.svg`, plus a tighter wordmark treatment in `components/logo.tsx`
  - Rebuilt the About page into a stronger product-story surface with clearer positioning, learning-loop framing, and contact/source calls to action
  - Extended the animated loading sprite experience to About, Examples, and Resources route loaders instead of returning empty loading states
  - Extended sprite-based loading states across learn, tools, examples, practice, and key admin detail/list pages so page-level loading now uses the shared animated loader treatment more consistently
  - Tightened the About hero against overflow on smaller screens and scaled up the branded mark so the refreshed identity lands more clearly
  - Reframed the shared markdown renderer as a more polished reading surface and upgraded the admin markdown editor chrome with a clearer lesson-studio header
  - Reworked the admin lesson editor into a cleaner studio layout with persistent publishing controls, visible stats, and a less cluttered editing flow
  - Replaced the cramped lesson-editor live split with write, preview, and split modes backed by the shared markdown renderer for a more intuitive authoring experience
  - Refreshed the main admin content index pages with clearer summary headers, stats, and search panels so courses, examples, and practice questions match the newer admin UX direction
  - Aligned the browser tab icon with the shared logo icon asset and pruned stale milestone-only docs from the documentation directory while tightening the active docs index
  - Fixed the remaining Next 15 route parameter typing mismatch in `app/api/admin/practice-questions/[id]/route.ts` so repository type checks return cleanly again
  - Tightened admin/dashboard RBAC handling and cleared lingering TypeScript health issues across admin, tools, practice, and shared UI files
  - Added Learn/Workbench/Validate workspace modes to the tools workbench
  - Added in-app diagnostics surfacing for import, save, library, grammar, example, and runtime failures
  - Removed generated Playwright report artifacts from versioned output and ignored them in repository rules

### Added
- Regression coverage for modularized tools helpers and domain exports in `tests/tools-modularization.spec.ts`
- Route-level tools error boundary in `app/tools/error.tsx`
- Starter template presets and mode behavior coverage in `tests/tools-behavior.spec.ts`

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
