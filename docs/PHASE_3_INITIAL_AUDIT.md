# Phase 3 Initial Audit — Scopely

**Audit Date:** 2026-12-07
**Repository:** `D:\scopely` (`origin`: `https://github.com/Dark-Niket/scopely.git`)
**Branch / Commit:** `main` @ `de32ea0` (`Merge pull request #1 from Dark-Niket/feat/phase-2-backend-ai`), clean working tree
**Phase:** Phase 3 — Product Validation, AI Evaluation & Production Reliability

---

## 1. Executive Summary

Scopely has completed Phase 1 (Next.js 15 frontend prototype) and Phase 2 (Next.js Route Handler API, PostgreSQL + Drizzle ORM persistence, and multi-provider AI integration).

An end-to-end inspection of the repository reveals a **well-structured core invariant** (strict verbatim-quote verification in `src/services/analysis/verify.ts` and `src/server/ai/output-validator.ts`), passing baseline unit/component checks (`typecheck`, `lint`, and 85 Vitest tests), and working Drizzle migrations (`drizzle/0000_rare_barracuda.sql`).

However, the audit also uncovered **critical (P0) and major (P1) reliability, security, and product-truth gaps** that prevent the current build from being trusted for real-world users without remediation:

1. **P0 — Unsigned session fallback & missing `SESSION_SECRET`:** In `src/server/security/session.ts`, when `SESSION_SECRET` is unset (which is currently true in `.env.local`), `getOrCreateSession()` accepts any UUID-shaped string in the `scopely_session` cookie without HMAC verification, allowing session spoofing and rate-limit bypass.
2. **P0 — Misleading "Nothing is sent to a server / local only" copy:** Multiple UI screens (`src/features/landing/landing-page.tsx`, `src/features/dashboard/dashboard-screen.tsx`, `src/features/brief/brief-editor-screen.tsx`, `src/components/workspace-shell.tsx`) still tell users *"Nothing is sent to a server"* and *"Saved in this browser. No account, no server"* even when `NEXT_PUBLIC_ANALYSIS_MODE=api` sends requests to `/api/v1/analyses`, PostgreSQL, and third-party AI providers.
3. **P1 — Frontend/Backend persistence split:** `RecentScreen` (`src/features/recent/recent-screen.tsx`) and `useWorkspaceStore` (`src/store/workspace.ts`) only read from `localStorage` (`scopely-workspace-v1`, capped at 8 items) and never hydrate from `GET /api/v1/projects` or `GET /api/v1/projects/[id]`. Meanwhile, `QuestionsScreen` (`src/features/questions/questions-screen.tsx`) stores `reviewOverrides` in ephemeral React `useState`, losing review status changes across route navigation.
4. **P1 — Unvalidated UUID route parameters causing HTTP 500s:** `/api/v1/projects/[id]/*` and `/api/v1/analyses/[id]` pass raw `id` strings straight to PostgreSQL `uuid` columns, causing unhandled Postgres syntax errors (`500 INTERNAL_ERROR`) instead of `400 VALIDATION_ERROR` or `404 NOT_FOUND` on malformed IDs.
5. **P1 — AI failover & validation gaps:** `AnthropicProvider` (`src/server/ai/anthropic-provider.ts`) is omitted from `buildDefaultFailoverChain()` (`src/server/ai/fallback-provider.ts`), `GeminiProvider` passes the API key in the URL query string (`?key=...`), and quote-verification failures in `validateAndBuildAnalysisResult()` throw `502` without triggering provider failover.
6. **P1 — Health check & rate limiter limitations:** `/api/v1/health` checks env var presence rather than live DB connectivity, and `checkRateLimit()` (`src/server/security/rate-limit.ts`) uses an unbounded, single-instance in-memory `Map` applied only to `POST /api/v1/analyses`.

---

## 2. Repository & Environment State

- **Runtime & Package Manager:** Next.js `^15.1.6`, React `^19.0.0`, TypeScript `^5.7.3` (`strict: true`), Drizzle ORM `^0.45.4` + `pg` `^8.23.1`, Zustand `^5.0.3`, Zod `^3.24.1`, Vitest `^2.1.8`, Playwright `^1.49.1`.
- **Configured `.env.local` keys (values not inspected):** `AI_PROVIDER`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_FREE_ONLY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ANALYSIS_MODE`, `DATABASE_URL`.
  - **Missing in `.env.local`:** `SESSION_SECRET`, `ANTHROPIC_API_KEY`.
- **Deployment URL:** No external production or staging URL is recorded in `README.md`, `docs/DEPLOYMENT.md`, `docs/TECH_STACK.md`, or `playwright.config.ts`. Live validation will target a local production build (`npm run build && npm run start`) against the configured PostgreSQL and AI provider keys unless an external deployment URL is provided.

---

## 3. Architecture Inspection

### 3.1 Frontend (`src/app/`, `src/features/`, `src/components/`, `src/store/`)
- **Routes:** `/`, `/dashboard`, `/analysis/loading`, `/analysis/results`, `/brief`, `/deliverables`, `/questions`, `/recent`.
- **State management:** Zustand persisted store (`scopely-workspace-v1`, `version: 1`, `MAX_HISTORY = 8`) with `skipHydration: true` and `StoreHydrator`.
- **Observation:** `LoadingScreen` (`src/features/loading/loading-screen.tsx`) runs a fixed `DURATION_MS = 3400` progress timer alongside `getAnalysisService().analyse(request, { signal })`. If the AI API takes longer than 3.4s, the progress bar sits at `100%` while awaiting the network promise.

### 3.2 API Endpoints (`src/app/api/v1/`)
- `GET /api/v1/health` — Reports `status`, `aiProvider`, `aiConfigured`, `databaseConfigured`, `timestamp`.
- `POST /api/v1/analyses` — Rate-limited (10 req / 60s per `sessionId`), Zod-validated (`20..4000` chars), runs `orchestrateAnalysis()`.
- `GET /api/v1/analyses/[id]` — Fetches a single analysis scoped to `sessionId`.
- `GET /api/v1/projects` — Lists up to 20 projects for `sessionId`.
- `GET / PATCH / DELETE /api/v1/projects/[id]` — Reads project + latest analysis, updates project title/status or finding `editedStatement`, or deletes project.
- `GET / PATCH /api/v1/projects/[id]/brief` — Reads or updates `project_briefs.title` and `fields_json`.
- `GET /api/v1/projects/[id]/questions` — Reads questions for latest analysis.
- `PATCH /api/v1/projects/[id]/questions/[questionId]` — Updates `reviewStatus` and optional `clientAnswer`.
- `PATCH /api/v1/projects/[id]/deliverables/[deliverableId]` — Updates `isCompleted`.

### 3.3 AI Integration & Prompts (`src/server/ai/`)
- **Prompt (`src/server/ai/prompts/scope-analysis-v1.ts`):** Wraps user input in `<untrusted_project_request>...</untrusted_project_request>`, instructs strict verbatim quote extraction for `confirmed`/`unclear` and `quote: null` for `missing`, and defines `SCOPE_ANALYSIS_TOOL`.
- **Providers:** `OpenRouterProvider`, `GroqProvider` (via `OpenAICompatProvider`), `GeminiProvider`, `AnthropicProvider`, orchestrated by `FallbackAIProvider`.
- **Validation (`src/server/ai/output-validator.ts`):**
  - Parses payload against `aiRawAnalysisSchema`.
  - Forces `quote: null` for `missing` findings.
  - Verifies `params.request.includes(quote)` for `confirmed`/`unclear` findings; drops non-matching findings and increments `rejectedFindingCount`.
  - Calls `validateAnalysisResult()` from `src/services/analysis/verify.ts`.

### 3.4 Database Schema & Migrations (`src/server/db/`)
- **Migration:** `drizzle/0000_rare_barracuda.sql` creates `projects`, `analyses`, `findings`, `clarification_questions`, `deliverables`, `project_briefs` with cascading foreign keys and 3 indexes (`idx_projects_session_updated`, `idx_analyses_project_version`, `idx_analyses_hash`).
- **Connection (`src/server/db/index.ts`):** `pg.Pool` (`max: 10`, `idleTimeoutMillis: 30_000`) with `ssl: { rejectUnauthorized: false }` when `supabase.co`/`supabase.com`/`sslmode=require` or `NODE_ENV === "production"`.

---

## 4. Detailed Findings & Risks

### 4.1 Security & Access Control
- **[P0 — Verified] Unsigned session cookie acceptance:** `src/server/security/session.ts` lines 51–53 accept any raw UUID cookie when `SESSION_SECRET` is unset. In `.env.local`, `SESSION_SECRET` is not set. Anyone can forge `scopely_session=<uuid>` to access another session's projects (if UUID is known) or evade per-session rate limits.
- **[P1 — Verified] Unvalidated UUID path parameters:** `[id]` in `/api/v1/projects/[id]`, `/api/v1/analyses/[id]`, etc. is not validated with `z.string().uuid()`. Malformed IDs cause a Postgres `22P02` error and return `500 INTERNAL_ERROR`.
- **[P1 — Verified] Gemini API key in URL query string:** `src/server/ai/gemini-provider.ts` line 43 sends `?key=${encodeURIComponent(this.apiKey)}` instead of the `x-goog-api-key` header, increasing accidental exposure risk in HTTP/proxy logs.
- **[P2 — Verified] In-memory rate limiting only on `POST /api/v1/analyses`:** `src/server/security/rate-limit.ts` uses an in-memory `Map` that never evicts expired keys and does not share state across serverless instances. Read/write endpoints (`/api/v1/projects/*`) have no rate limiting.
- **[P2 — Verified] TLS certificate verification disabled for DB:** `src/server/db/index.ts` sets `rejectUnauthorized: false` whenever SSL is enabled.
- **[Info — Verified] No user authentication:** There is no user registration/login/password/OAuth system; access control is solely anonymous cookie-based session isolation (`scopely_session`).

### 4.2 Privacy & Honest Product Claims
- **[P0 — Verified] False "local-only / nothing sent to server" claims:**
  - `src/features/landing/landing-page.tsx` (line 43): *"Nothing is sent to a server."*
  - `src/features/dashboard/dashboard-screen.tsx` (line 158): *"Stored in this browser only."*
  - `src/features/brief/brief-editor-screen.tsx` (line 245): *"Saved briefs live in this browser only."*
  - `src/components/workspace-shell.tsx` (lines 198–201): *"Local session only / Saved in this browser. No account, no server."*
  - In `api` mode, requests are sent to `/api/v1/analyses`, stored in PostgreSQL, and transmitted to third-party AI providers (OpenRouter, Groq, or Google Gemini).

### 4.3 AI Quality, Reliability & Failover
- **[P1 — Verified] `AnthropicProvider` unreachable via `getAIProvider()`:** `src/server/ai/fallback-provider.ts` `buildDefaultFailoverChain()` only checks OpenRouter, Groq, and Gemini keys. Setting `AI_PROVIDER=anthropic` with `ANTHROPIC_API_KEY` falls back to other providers or returns `null` (mock mode!).
- **[P1 — Verified] Quote-verification failure bypasses failover:** `FallbackAIProvider` only checks `aiRawAnalysisSchema` before returning. `validateAndBuildAnalysisResult()` runs afterwards in `pipeline.ts`; if a model fabricates all quotes (or all confirmed/unclear quotes), it throws `502` instead of failing over to the next candidate in the chain.
- **[P1 — Verified] Weak quote-length & empty-confirmed guard:** `output-validator.ts` only checks `params.request.includes(quote)`. A 1-character quote like `"."` or `"a"` passes verbatim matching, and if all `confirmed`/`unclear` findings are dropped leaving only `missing` findings, the pipeline still returns `200/201` with zero confirmed/unclear findings.
- **[P2 — Verified] `OpenAICompatProvider` has `MAX_RETRIES = 0`:** Transient 429/5xx errors on a single model rely exclusively on `FallbackAIProvider` switching models rather than retrying once on transient network blips.
- **[Untested] Live AI accuracy across 12 required scenarios:** Existing `tests/eval/dataset.json` has 9 scenarios and `eval-dataset.test.ts` only runs against `provider: null` (mock mode), not against live AI providers.

### 4.4 Frontend–Backend Integration & Workflow Integrity
- **[P1 — Verified] Recent Activity & Reloads ignore PostgreSQL:** `RecentScreen` (`src/features/recent/recent-screen.tsx`) only reads `localStorage` (`useAnalyses()`). If a user clears `localStorage` or opens a new browser profile with the session cookie, `GET /api/v1/projects` is never called.
- **[P1 — Verified] Question review status lost on navigation:** `QuestionsScreen` (`src/features/questions/questions-screen.tsx`) stores `reviewOverrides` in component-local `useState`, not in `useWorkspaceStore`. Navigating away and returning resets the UI badge back to `"Open"` even if `PATCH /api/v1/projects/[id]/questions/[questionId]` succeeded in Postgres.
- **[P2 — Verified] `LoadingScreen` progress bar decouples from real API latency:** Fixed 3.4s timer (`DURATION_MS = 3400`) hits 100% before slow AI calls complete.
- **[P2 — Verified] `health` endpoint does not probe DB:** `/api/v1/health` returns `databaseConfigured: true` without executing `SELECT 1`.

### 4.5 Documentation & CI Drift
- **[P2 — Verified] `README.md`, `package.json`, and `AGENTS.md` still describe Phase 1:** `README.md` states *"This repository is the Phase 1 frontend prototype... No runtime network calls are made."*
- **[P2 — Verified] CI workflow (`.github/workflows/ci.yml`)** runs `typecheck`, `lint`, `test`, and `build` (with `NEXT_PUBLIC_ANALYSIS_MODE=mock`), but does not run Playwright E2E tests (`npm run test:e2e`).

---

## 5. Baseline Verification Results (Observed)

Ran on `main` @ `de32ea0` prior to any Phase 3 edits:

| Check | Command | Result | Notes |
| --- | --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASSED** | `tsc --noEmit` exited 0 |
| ESLint | `npm run lint` | **PASSED** | `next lint` exited 0, 0 warnings/errors |
| Unit & Component Tests | `npm test` | **PASSED** | 16 test files, 85 tests passed (`vitest run`) |
| Production Build | `npm run build` | **NOT YET RUN** | Scheduled in Milestone 3 |
| E2E Browser Tests | `npm run test:e2e` | **NOT YET RUN** | Scheduled in Milestone 3 |

---

## 6. Proposed Phase 3 Execution Plan & Milestones

| Milestone | Scope | Key Deliverables |
| --- | --- | --- |
| **M1 — Initial Audit** | Full repo inspection & audit report | `docs/PHASE_3_INITIAL_AUDIT.md` (this document) |
| **M2 — AI Quality Evaluation** | Build 12-category evaluation dataset; run live AI + mock evaluations; verify verbatim quotes, contradiction surfacing, prompt injection resistance, and question quality | `docs/AI_EVALUATION_DATASET.md`, `docs/AI_EVALUATION_RESULTS.md`, updated `tests/eval/dataset.json` |
| **M3 — E2E Workflow, Performance, Security, Privacy & UX Audits** | Build & run local production server (`next start`) against configured DB & AI; test full user workflows (happy path + edge/error cases); measure latencies; audit security, privacy, and UX | `docs/END_TO_END_TEST_RESULTS.md`, `docs/PERFORMANCE_REPORT.md`, `docs/SECURITY_AUDIT.md`, `docs/PRIVACY_REVIEW.md`, `docs/UX_REVIEW.md` |
| **M4 — Issue Triage & P0/P1 Remediation** | Classify all findings into P0–P3; fix P0 and P1 issues with regression tests on a `feat/phase-3-validation` branch | `docs/PHASE_3_ISSUES.md`, `docs/PHASE_3_ROADMAP.md`, `docs/PHASE_3_TASK_TRACKER.md`, code fixes + tests |
| **M5 — Final Verification & Release Readiness** | Re-run full test suite, production build, and Playwright E2E; update `README.md` and docs; commit and push Phase 3 branch | Clean passing checks, updated docs, readiness verdict |
