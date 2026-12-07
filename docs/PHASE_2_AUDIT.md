# Phase 2 Audit — Scopely Phase 1 Inspection

**Audit Date:** 2026-12-07
**Audited Branch / Commit:** `main` @ `9e58909` (`docs: mark phase 1 release complete`)
**Working Branch:** `feat/phase-2-backend-ai`

## 1. Existing Architecture

Scopely Phase 1 is a client-rendered Next.js 15 (App Router) application with strict TypeScript and Tailwind CSS 3.4. There is no backend, no database, and no network calls for product data.

```text
src/app/          Next.js App Router pages and metadata
src/features/     Screen composition (landing, dashboard, loading, results, brief, checklist, questions, recent)
src/components/   Reusable UI primitives (WorkspaceShell, Badge, Button, Toast, EmptyState, BrandMark)
src/lib/          Pure helpers (validation.ts, selectors.ts, brief.ts, utils.ts)
src/services/     Analysis boundary (AnalysisService interface, MockAnalysisService, verify.ts)
src/store/        Zustand persisted store (scopely-workspace-v1) + derived React hooks
src/types/        Domain contracts (src/types/analysis.ts)
src/mocks/        Deterministic sample requests and fixtures
```

Dependency flow is strictly one-way: `app -> features -> components/store -> services -> types`. Services never import React.

## 2. Existing Technology Stack

- **Framework:** Next.js `^15.1.6` (App Router, `reactStrictMode: true`, `poweredByHeader: false`)
- **UI:** React `^19.0.0`, Tailwind CSS `^3.4.17`, Lucide React `^0.469.0`, self-hosted `@fontsource/inter` and `@fontsource/jetbrains-mono`
- **State:** Zustand `^5.0.3` with `persist` middleware (`localStorage`, key `scopely-workspace-v1`, `version: 1`, `skipHydration: true`)
- **Validation:** Zod `^3.24.1`
- **Testing:** Vitest `^2.1.8`, `@testing-library/react` `^16.1.0`, `@playwright/test` `^1.49.1`
- **Language:** TypeScript `^5.7.3` (`strict: true`, `noUncheckedIndexedAccess: true`)

**Environment observations at audit time:**
- `node_modules` is not installed in the fresh workspace yet (`npm run typecheck`, `lint`, `test` require `npm install`).
- `ANTHROPIC_API_KEY` is configured in the host environment.
- `OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `DATABASE_URL`, `POSTGRES_URL`, and `SUPABASE_URL` are unset.
- No `.github/workflows` directory exists yet.

## 3. Existing Functional Capabilities

1. **Landing (`/`):** Marketing overview with product preview and CTA to `/dashboard`.
2. **Dashboard (`/dashboard`):** Request textarea (20–4,000 chars, Zod-validated), live character counter, 3 rotating sample requests, local-only privacy notice, stores `pendingRequest` in Zustand and navigates to `/analysis/loading`.
3. **Loading (`/analysis/loading`):** Simulated 3.4s staged progress UI calling `getAnalysisService().analyse(request)`, with skip button, retry path on error, and empty-request guard.
4. **Results (`/analysis/results`):** Displays summary counts (`confirmed`, `unclear`, `missing`), status filter tabs, quote-backed cards for confirmed/unclear findings, "To be confirmed" cards for missing items, collapsible original request panel, and accessible `EditFindingDialog` (persisted as `findingEdits[analysisId][findingId]`).
5. **Project Brief (`/brief`):** 10 structured brief fields (`overview`, `objectives`, `audience`, `deliverables`, `features`, `constraints`, `timeline`, `responsibilities`, `acceptance`, `decisions`) with status badges, editable title and fields, dirty/saved state, copy-to-clipboard, and disabled `Export (Soon)` button.
6. **Deliverables Checklist (`/deliverables`):** Confirmed vs Pending deliverables with progress bar and persistent checkbox state (`checked[analysisId]`).
7. **Clarification Questions (`/questions`):** Priority-grouped (`high`, `medium`, `low`) questions with reason, related finding label, individual copy, and bulk copy.
8. **Recent Activity (`/recent`):** Lists up to `MAX_HISTORY` (8) locally stored analyses with counts and relative timestamps, allowing switching `currentId`.

## 4. Current Mock Service Implementation

- **Seam:** `src/services/analysis/types.ts` defines:
  ```ts
  export interface AnalysisService {
    analyse(input: string): Promise<AnalysisResult>;
  }
  ```
- **Singleton:** `getAnalysisService()` in `src/services/analysis/mock/index.ts` returns a `MockAnalysisService` instance.
- **Submission flow:** `DashboardScreen` validates input via `validateRequest()` (`src/lib/validation.ts`), calls `useWorkspaceStore.startAnalysis(value)`, and routes to `/analysis/loading`. `LoadingScreen` calls `getAnalysisService().analyse(request)` and stores the result via `addAnalysis(result)`.
- **Mock logic:** Normalises whitespace, checks exact match against 3 hand-authored sample fixtures (`sample-coffee`, `sample-fitness`, `sample-ceramics`), otherwise delegates to `createGenericAnalysis()` (`src/services/analysis/mock/generic-analyser.ts`) which uses keyword/regex heuristics.
- **Invariant enforcement:** `assertValid()` calls `validateAnalysisResult()` (`src/services/analysis/verify.ts`) which checks:
  - `missing` findings have `quote === null`.
  - `confirmed` and `unclear` findings have a non-empty `quote` that is a verbatim substring of `result.request`.
  - No duplicate finding/question IDs, valid `relatedFindingId` references, and valid `defaultChecked` IDs.

## 5. Existing Data Contracts

Defined in `src/types/analysis.ts`:
- `Finding`: `{ id, status: "confirmed" | "unclear" | "missing", statement, detail?, quote: string | null, category }`
- `ClarificationQuestion`: `{ id, priority: "high" | "medium" | "low", question, reason, relatedFindingId: string | null, label }`
- `BriefField`: `{ id: BriefFieldId, label, value, status: "confirmed" | "partial" | "unclear" | "missing", statusLabel }`
- `Deliverable`: `{ id, title, description, group: "confirmed" | "pending", pendingLabel: "Confirmed" | "Pending" | "To be confirmed" }`
- `AnalysisResult`: `{ id, projectTitle, request, createdAt, engine: "mock" | "ai", findings, questions, brief, deliverables, defaultChecked }`

Note: `AnalysisResult.engine` already anticipates `"ai"` alongside `"mock"`.

## 6. Reusable Components & Helpers

- `src/services/analysis/verify.ts` (`verifyFindings`, `verifyAnalysis`, `validateAnalysisResult`) — directly reusable on the server as Output Validation (Step 7 of the AI pipeline).
- `src/lib/validation.ts` (`analysisRequestSchema`, `MAX_REQUEST_LENGTH`, `MIN_REQUEST_LENGTH`) — reusable for API input validation.
- `src/lib/selectors.ts` & `src/lib/brief.ts` — pure presentation selectors, unchanged.
- `src/components/**` & `src/features/**` — all UI screens and components are preserved; only data-fetching/persistence hooks and honest engine/error states need integration.
- `src/services/analysis/mock/**` — preserved intact for `NEXT_PUBLIC_ANALYSIS_MODE=mock` development and automated tests.

## 7. Architectural Limitations & Technical Debt

1. **No server-side execution:** Everything runs in the browser; no API routes exist.
2. **No persistent database:** Data lives only in `localStorage` (`scopely-workspace-v1`), capped at 8 analyses, per-browser/per-device, with no backup or server-side project entities.
3. **No session/ownership model:** No server-side session scoping for projects.
4. **No AI provider abstraction or prompt architecture:** No LLM client, structured output schema, prompt templates, or prompt-injection defenses exist.
5. **Simulated loading:** `LoadingScreen` uses a hardcoded 3.4s timer (`DURATION_MS = 3400`) and swallows error details (`catch { setStatus("error"); }`) without surfacing specific API error messages or request cancellation (`AbortController`).
6. **Evidence representation:** Phase 1 `Finding` uses `quote: string | null` without explicit `{ quote, verified }` metadata or `metadata` (provider, model, token usage, prompt version, duration) on `AnalysisResult`.
7. **Question review state:** `ClarificationQuestion` has no persisted review state (`open` / `sent` / `resolved`), and `Deliverable` checked state is stored only in `localStorage` rather than a database.
8. **Security headers & rate limiting:** `next.config.ts` has no CSP/security headers, and there is no API rate limiting.

## 8. Required Modifications

1. **Server-side API (`src/app/api/v1/**`):** Implement versioned REST endpoints for analyses, projects, briefs, deliverables, and questions, plus `/api/v1/health`.
2. **Database Layer (`src/server/db/**`):** Introduce PostgreSQL + Drizzle ORM with schema migrations for `projects`, `analyses`, `findings`, `clarification_questions`, `deliverables`, and `project_briefs`, scoped by an HTTP-only anonymous workspace session cookie.
3. **AI Engine (`src/server/ai/**`):** Implement `AIProvider` abstraction, Anthropic Claude adapter, versioned prompt templates with prompt-injection defenses, structured output parsing, server-side quotation verification, and retry/timeout handling.
4. **Domain Contract Extension (`src/types/analysis.ts`):** Add optional `evidence?: { quote: string | null; verified: boolean }`, `metadata` (provider, model, promptVersion, durationMs, tokenUsage, cached), question `reviewStatus`, and `source: "ai" | "mock" | "cache"` while remaining backward-compatible with Phase 1 fixtures.
5. **Frontend Integration (`src/services/analysis/**`, `src/store/**`, `src/features/**`):** Add `ApiAnalysisService` implementing `AnalysisService`, environment-based service selection (never silently falling back to mock on AI failure), `AbortController` support in `LoadingScreen`, honest error messaging, and API-backed persistence for edits/checklists/questions alongside local cache hydration.

## 9. Recommended Migration Strategy

1. **Additive contracts first:** Extend `src/types/analysis.ts` and `verify.ts` without breaking Phase 1 tests or fixtures.
2. **Backend & DB foundation:** Add `src/server/` modules and `/api/v1/*` routes with Zod validation and Drizzle schema.
3. **AI Engine behind `AIProvider`:** Build prompt templates, structured output schema, quotation verifier, and evaluation suite before wiring to the UI.
4. **Dual-mode frontend:** Keep `MockAnalysisService` available via `NEXT_PUBLIC_ANALYSIS_MODE=mock` (and in unit tests), while defaulting production/configured environments to `ApiAnalysisService`.
5. **Honest failure & migration:** Existing `localStorage` data remains readable; new analyses created via API persist in PostgreSQL and sync to the workspace store.
