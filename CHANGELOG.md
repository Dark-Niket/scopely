# Changelog

All notable changes to Scopely are recorded here. The project follows a lightweight version of Keep a Changelog and uses semantic versioning for the prototype.

## [0.3.0] — 2026-12-07

Phase 3: Product Validation, AI Evaluation & Production Reliability.

### Added

- Expanded AI evaluation dataset (`tests/eval/dataset.json`) to all 12 required scenarios (clear, vague, short, contradictory, unrealistic deadline, multi-deliverable, missing budget, ambiguous tech, conflicting constraints, irrelevant info, prompt injection, sufficient info).
- Phase 3 audit and validation reports (`PHASE_3_INITIAL_AUDIT.md`, `AI_EVALUATION_DATASET.md`, `AI_EVALUATION_RESULTS.md`, `END_TO_END_TEST_RESULTS.md`, `SECURITY_AUDIT.md`, `PRIVACY_REVIEW.md`, `PERFORMANCE_REPORT.md`, `UX_REVIEW.md`, `PHASE_3_ISSUES.md`, `PHASE_3_ROADMAP.md`, `PHASE_3_TASK_TRACKER.md`).
- Regression tests for HMAC session cookie enforcement (`session.test.ts`), UUID path validation (`errors.test.ts`, `brief/route.test.ts`), and 1-char/all-rejected quote guards (`output-validator.test.ts`).
- Live DB probe support on `GET /api/v1/health?probe=db` and server-backed project loading in `RecentScreen`.

### Fixed

- **P0:** Enforced HMAC-SHA256 signing/verification on `scopely_session` cookies even when `SESSION_SECRET` is unset (using a CSPRNG process-ephemeral secret instead of accepting raw unsigned UUIDs).
- **P0:** Replaced misleading *"Nothing is sent to a server"* / *"Saved in this browser only"* copy with mode-aware disclosures across Landing, Dashboard, Brief Editor, Recent Activity, and Workspace Shell.
- **P1:** Added `requireUuid()` validation on all `/api/v1/projects/[id]/*` and `/api/v1/analyses/[id]` routes; moved Gemini API key to `x-goog-api-key` header; added `AnthropicProvider` to `buildDefaultFailoverChain()`; wired quote-verification failures into `FallbackAIProvider` failover; persisted question review statuses in Zustand.
- **P2:** Capped `LoadingScreen` simulated progress at 92% until API completion; enabled `MAX_RETRIES = 1` in `OpenAICompatProvider`; added expired-bucket pruning in `rate-limit.ts`; updated `README.md` and `package.json`.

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
