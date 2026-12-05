# Development Phases

## Phase 0 — Discovery and planning

**Status:** COMPLETE
**Objective:** Understand the supplied designs, environment, and product before writing feature code.

**Scope**
- Inspect repository, designs, tooling, Git and GitHub availability.
- Inventory all screens, layout, typography, colour, components, and interactions.
- Select stack and architecture.
- Create documentation, phases, roadmap, milestones, task tracker.
- Initialise Git and publish the initial repository state.

**Deliverables**
- `DESIGN_INVENTORY.md`, `PRODUCT_REQUIREMENTS.md`, `TECH_STACK.md`, `ARCHITECTURE.md`.
- `SYSTEM_DESIGN.md`, `DEVELOPMENT_PHASES.md`, `ROADMAP.md`, `MILESTONES.md`, `TASK_TRACKER.md`.
- API, data model, testing, security, deployment, ADR, changelog, known issues, future scope docs.
- `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.gitignore`.

**Dependencies:** Access to `/designs`, Node runtime, Git, authenticated `gh`.

**Testing:** Design inventory cross-checked against every file in `/designs`; stack install verified.

**Completion criteria:** Every design file inspected; all required docs exist; architecture and stack recorded; GitHub repository created and initial commit pushed.

---

## Phase 1 — Frontend mock prototype

**Status:** IN PROGRESS
**Objective:** A fully navigable, polished, interactive prototype of the complete product experience using local data only.

**Scope**
- Design system implementation from supplied tokens.
- Seven designed screens plus local Recent Activity.
- Deterministic mock analysis engine behind a service interface.
- Request validation, analysis simulation, results filtering, finding editing.
- Editable brief, checklist, clarification questions, copy actions, toasts.
- Empty, error, loading, and responsive states.
- Unit and browser tests; typecheck, lint, production build.
- Documentation kept in sync.

**Explicitly excluded:** backend, database, auth provider, LLM/API calls, email/chat integrations, file export.

**Dependencies:** Phase 0 complete.

**Deliverables**
- Working Next.js app in `src/`.
- Mock fixtures for coffee shop, mobile app, e-commerce.
- Test suites in `tests/`.
- Updated tracker, changelog, known issues, milestones.

**Testing requirements**
- Unit: quote validation, classification counts, deterministic engine, project-type variation, request schema, store transitions.
- Component: request validation and counter, results filters, checklist progress.
- Browser: landing → dashboard → sample insert → analyze → results → brief → checklist → questions → copy.
- Quality: `typecheck`, `lint`, `build`.
- Responsive check at 360, 768, 1024, 1440.

**Completion criteria:** All Definition of Done items met; main workflow verified; build passing; changes committed and pushed.

---

## Phase 2 — Backend and AI integration (NOT STARTED — not authorised)

**Objective:** Replace the mock service with a real, secure analysis pipeline.

**Scope**
- Evaluate and select backend, database, AI provider.
- Implement `POST /api/analyses` per `API_CONTRACTS.md`.
- AI extraction with structured output and server-side quote verification.
- Persistence, authentication, project history.
- Rate limiting, logging, monitoring, error handling.
- Export functionality.

**Dependencies:** Phase 1 complete and explicit authorisation. Provider/privacy/cost evaluation recorded as ADRs.

**Testing:** Contract tests, prompt evaluation set, quote-integrity tests, load/rate-limit tests, security review, e2e with real service.

**Completion criteria:** Verified structured output on benchmark requests; no unresolved quote-integrity failures; security and privacy review signed off; documentation updated.

---

## Phase 3 — Product maturity (PROPOSED)

Accounts, project history, reusable templates, PDF/DOCX export, richer editor, multilingual UI. Requires Phase 2.

## Phase 4 — Collaboration (PROPOSED)

Team workspaces, shared briefs, client review links, comments, approvals, version history. Requires Phase 3.

## Phase 5 — Ecosystem (PROPOSED)

Project management and communication integrations, estimation support, organisation administration, analytics. Requires Phase 4.
