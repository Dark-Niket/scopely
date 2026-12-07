# Scopely

**Stop guessing. Start scoping.**

Scopely turns vague client requests into structured project briefs. It separates what the client actually confirmed from what is ambiguous, flags the information that is still missing, and drafts prioritised clarification questions you can send back.

This repository contains **Scopely** (Phase 1–3): a full-stack Next.js 15 application with versioned `/api/v1/*` routes, PostgreSQL + Drizzle ORM persistence, multi-provider AI scope analysis (`gemini`, `openrouter`, `groq`, `anthropic`) with strict verbatim-quote verification, and an offline deterministic `mock` mode (`NEXT_PUBLIC_ANALYSIS_MODE=mock`).

---

## What it does

Paste a request such as:

> Build a modern website for my coffee shop. It should look premium, work on mobile, and be ready as soon as possible. I want customers to be able to see our menu and contact us.

Scopely produces:

| Output | Behaviour |
| --- | --- |
| **Confirmed requirements** | Explicit facts, each paired with a verbatim quote from the request. |
| **Unclear requirements** | Subjective or under-defined statements, also quote-backed. |
| **Missing information** | Required scope fields that are absent. Always marked **To be confirmed**; never given a quote. |
| **Project brief** | A structured, editable draft covering overview, objectives, audience, deliverables, features, constraints, timeline, responsibilities, acceptance criteria, and open decisions. |
| **Deliverables checklist** | Confirmed deliverables separated from items awaiting client confirmation, with persistent progress. |
| **Clarification questions** | Prioritised (high / medium / low) client-ready questions tied to specific gaps. |

The central product invariant: **an assumption is never silently promoted to a confirmed requirement.**

---

## Screens

| Route | Purpose |
| --- | --- |
| `/` | Marketing landing page with product preview. |
| `/dashboard` | Paste a request, see character count, insert an example, validate, and start analysis. |
| `/analysis/loading` | Staged analysis simulation with progress, step list, skip, retry, and error handling. |
| `/analysis/results` | Scope summary, status filters, quote-backed findings, original request panel, and finding editing. |
| `/brief` | Editable structured brief with saved/unsaved state, copy, and local persistence. |
| `/deliverables` | Interactive checklist with progress and confirmed/pending grouping. |
| `/questions` | Questions grouped by priority with per-question and copy-all actions. |
| `/recent` | Locally saved analyses, switchable and capped at eight entries. |

The disappearing **Templates** item and brief **Export** action are deliberately marked **Soon**. They are not stubs that silently fail.

---

## Tech stack

- **Next.js 15** App Router, **React 19**, **TypeScript** strict
- **Tailwind CSS 3.4** with the supplied Stitch design tokens
- **Zustand 5** with `persist` and a versioned localStorage key (`scopely-workspace-v1`)
- **PostgreSQL + Drizzle ORM** for session-scoped project, analysis, brief, deliverable, and question persistence
- **Multi-provider AI** (`gemini`, `openrouter`, `groq`, `anthropic`) with failover and strict verbatim-quote validation
- **Zod** for request and output validation
- **Lucide React** for icons
- **Vitest + React Testing Library** for unit/component tests
- **Playwright** for browser tests
- Self-hosted **Inter** and **JetBrains Mono** via Fontsource

Fonts and UI assets are bundled locally. In `api` mode, requests are sent to `/api/v1/*`, PostgreSQL, and the configured AI provider; in `mock` mode, no runtime network calls are made.

---

## Getting started

Requires Node.js 20+ (developed on Node 22).

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

### Commands

```bash
npm run dev        # development server
npm run typecheck  # strict TypeScript check
npm run lint       # ESLint via Next.js
npm test           # Vitest unit + component tests
npm run build      # production build
npm run start      # serve the production build
npm run test:e2e   # Playwright (requires a prior build)
```

First-time browser test setup:

```bash
npx playwright install chromium
```

The Playwright config starts `next start` automatically, so run `npm run build` before `npm run test:e2e`.

---

## Project structure

```text
src/
  app/                 Next.js routes, layout, global styles, error/404
  components/          Shared UI primitives and workspace shell
  features/            Screen-level components by feature
  lib/                 Validation, selectors, formatting, clipboard, brief text
  mocks/               Three deterministic sample requests and fixtures
  services/analysis/   AnalysisService interface, mock implementation, verifier
  store/               Zustand workspace store and derived hooks
  types/               Domain contracts and invariants
e2e/                   Playwright journey and responsive tests
docs/                  Product, architecture, data, testing, security, and delivery docs
designs/               Supplied Stitch reference exports (read-only source material)
```

The analysis engine sits behind `AnalysisService`, so a future real implementation can replace the mock without changing UI code.

---

## Data and privacy

- Analyses, finding edits, brief edits, and checklist state are stored in **`localStorage` under `scopely-workspace-v1`**.
- Nothing is uploaded. There are no analytics, cookies, or third-party requests.
- History is capped at eight analyses and is local to one browser profile. Clearing site data deletes it.
- The UI states this clearly; the product never implies cloud sync or accounts.

See [`docs/SECURITY.md`](docs/SECURITY.md) for the full threat model and privacy posture.

---

## Quality

Current verified status:

- `npm run typecheck` — passing
- `npm run lint` — passing with no warnings
- `npm test` — 46 tests across 5 files passing
- `npm run build` — successful static production build
- `npm run test:e2e` — 3 Playwright tests passing (desktop journey + responsive nav)

The test suite enforces quote integrity, sample counts, deterministic analysis, store behaviour, selector logic, form validation, and the main browser journey.

---

## Documentation

Start with:

- [`docs/PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md) — problem, users, scope, success criteria
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system boundaries and data flow
- [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md) and [`docs/DATA_MODELS.md`](docs/DATA_MODELS.md) — contracts and invariants
- [`docs/DESIGN_INVENTORY.md`](docs/DESIGN_INVENTORY.md) — how every supplied screen maps to the app
- [`docs/TESTING_STRATEGY.md`](docs/TESTING_STRATEGY.md) — required coverage
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — key trade-offs
- [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md) — honest limitations
- [`docs/FUTURE_SCOPE.md`](docs/FUTURE_SCOPE.md) — what Phase 2 could become

Contributor and agent guidance lives in [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`AGENTS.md`](AGENTS.md).

---

## Phase boundary

Phase 1 is intentionally frontend-only. The mock analyser is deterministic and rule-based. It does not understand language, call a model, or claim to. Any future AI integration must implement the existing `AnalysisService` contract and preserve the quote and missing-data invariants documented in `docs/`.
