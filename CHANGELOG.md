# Changelog

All notable changes to Scopely are recorded here. The project follows a lightweight version of Keep a Changelog and uses semantic versioning for the prototype.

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
