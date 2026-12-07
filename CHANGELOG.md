# Changelog

All notable changes to Scopely are recorded here. The project follows a lightweight version of Keep a Changelog and uses semantic versioning for the prototype.

## [0.3.0] — 2026-12-07

Phase 4: Product Experience, UX Refinement & Usability.

### Changed

- Replaced misleading local-only workspace messaging with mode-aware copy for mock simulation vs Scopely API analysis/sync.
- Improved dashboard first-run experience with product explanation, input guidance, outcome preview, and selectable sample requests.
- Improved analysis results readability with a "How to read this analysis" legend, section descriptions, explicit evidence labels, and clearer missing-information guidance.
- Improved project brief editor confidence with AI-drafted/editable messaging, last local save time, and honest local/synced/failure save feedback.
- Improved clarification questions workflow with explicit review-status controls and clearer copy/status guidance.
- Improved recent-activity and loading copy to set expectations and avoid false persistence claims.
- Updated Playwright config to use portable Chromium projects for local/CI execution.

### Documentation

- Added `docs/PHASE_4_UX_AUDIT.md`, `docs/PHASE_4_DESIGN_DECISIONS.md`, `docs/PHASE_4_IMPLEMENTATION.md`, `docs/PHASE_4_TEST_RESULTS.md`, and `docs/PHASE_4_TASK_TRACKER.md`.

## [0.2.0] — 2026-12-07

Phase 2: Backend API, AI Integration, and Persistent Data.

### Added

- Versioned `/api/v1/*` backend Route Handlers (`health`, `analyses`, `projects`, `brief`, `questions`, `deliverables`).
- Provider-agnostic `AIProvider` abstraction with adapters for OpenRouter (enforcing `:free` models), Groq, Google AI Studio (Gemini), and Anthropic Claude.
- Versioned prompt architecture (`scope-analysis-v1`) with XML untrusted-input isolation for prompt-injection resistance.
- Server-side `output-validator.ts` enforcing Zod schema validity, verbatim quote verification, and automatic rejection of fabricated quotes.
- PostgreSQL + Drizzle ORM schema and initial SQL migration (`drizzle/0000_rare_barracuda.sql`) for `projects`, `analyses`, `findings`, `clarification_questions`, `deliverables`, and `project_briefs`.
- Anonymous `HttpOnly` session cookie isolation (`scopely_session`), sliding-window rate limiting, and structured JSON logging without request-body leakage.
- `ApiAnalysisService` and frontend API sync for finding edits, brief saves, and deliverable toggles, with honest error reporting and source badges (`AI Analysis`, `Cached Result`, `Mock Simulation`).
- 9-scenario AI evaluation dataset (`tests/eval/dataset.json`), security headers in `next.config.ts`, and `.github/workflows/ci.yml`.

## [0.1.0] — 2026-12-05

First complete Phase 1 frontend prototype.

### Added

- Next.js 15 App Router application with React 19 and strict TypeScript.
- Supplied Stitch design system translated into Tailwind tokens, Inter and JetBrains Mono fonts, and Lucide icons.
- Marketing landing page with product preview, features, workflow, and CTA.
- Dashboard for pasting a client request, with live character count, three rotating examples, Zod validation, and local-only notice.
- Simulated analysis loading screen with staged progress, skip action, retry path, and missing-request guard.
- Results dashboard with scope summary, status filters, quote-backed confirmed/unclear findings, missing fields, original request panel, and an accessible finding edit dialog.
- Structured project brief editor with per-field status badges, dirty/saved state, copy action, and local save.
- Deliverables checklist with confirmed/pending groups, progress bar, persistent checked state, and empty state.
- Clarification questions grouped by priority with per-question copy and copy-all, plus honest clipboard failure handling.
- Recent Activity screen listing locally saved analyses with counts and timestamps.
- Zustand workspace store with versioned localStorage persistence, hydration guard, history cap, finding edits, brief edits, and checklist state.
- Deterministic mock analysis engine behind an `AnalysisService` interface, including three rich sample fixtures and a generic rule-based analyser for arbitrary input.
- Quote integrity verifier and structural analysis validation enforcing the confirmed/unclear vs missing invariant.
- Toast system, mobile navigation drawer, skip link, focus-visible styling, reduced-motion support, 404 and error boundaries.
- Vitest + React Testing Library suite covering validation, selectors, store actions, analysis counts, quote integrity, determinism, and dashboard interaction.
- Playwright desktop journey and responsive navigation tests.
- Full documentation set: product requirements, architecture, system design, data models, API contracts, design inventory, phases, roadmap, milestones, task tracker, testing strategy, security, deployment, decisions, known issues, future scope.
- Agent and contributor guidance (`AGENTS.md`, `CONTRIBUTING.md`).

### Known limitations

See `docs/KNOWN_ISSUES.md`. The analyser is rule-based, persistence is per-browser, and Templates/Export are intentionally unavailable.
