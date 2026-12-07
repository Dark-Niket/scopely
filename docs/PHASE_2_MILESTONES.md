# Phase 2 Milestones — Scopely

## M0 — Audit and Design
- **Tasks:** Inspect Phase 1; audit architecture & mock service; evaluate backend, AI, and DB options; document architecture, schemas, API contracts, security, privacy, prompts, evaluation, migration plan, roadmap, milestones, and tracker.
- **Dependencies:** Phase 1 complete (`main` @ `9e58909`).
- **Deliverables:** Complete `docs/` Phase 2 design suite.
- **Acceptance Criteria:** All required docs created/updated; no code changes before design sign-off.
- **Testing:** N/A (design milestone).
- **Status:** COMPLETED

## M1 — Backend Foundation
- **Tasks:** Install backend/DB/AI dependencies; create `src/server/config/env.ts`, logger, rate limiter, session cookie helper; define Drizzle schema and initial SQL migration; implement `/api/v1/health` and error envelope helpers.
- **Dependencies:** M0.
- **Deliverables:** `src/server/**`, `drizzle/**`, `/api/v1/health`, `.env.example`.
- **Acceptance Criteria:** `npm run typecheck`, `npm run lint`, and `npm test` pass; `/api/v1/health` returns valid status JSON.
- **Testing:** Unit tests for env validation, rate limiter, error helper, and health route.
- **Status:** NOT STARTED

## M2 — AI Engine
- **Tasks:** Implement `AIProvider` interface, `AnthropicProvider`, `scope-analysis-v1` prompt with injection defense, 8-step pipeline, `output-validator.ts` with verbatim quote verification, and `POST /api/v1/analyses`.
- **Dependencies:** M1.
- **Deliverables:** `src/server/ai/**`, `src/app/api/v1/analyses/route.ts`.
- **Acceptance Criteria:** AI output passes Zod + quote verification; fabricated quotes are rejected; `missing` findings have `quote === null`; prompt-injection test passes.
- **Testing:** Unit tests for pipeline, quote verifier, schema validator, and mocked provider; live provider check if credentials approved/available.
- **Status:** NOT STARTED

## M3 — Persistence
- **Tasks:** Implement Drizzle repositories (`project-repo.ts`, `analysis-repo.ts`), session-ownership enforcement, and `/api/v1/projects/*` & `/api/v1/analyses/:id` routes.
- **Dependencies:** M1, M2.
- **Deliverables:** `src/server/db/repositories/**`, `src/app/api/v1/projects/**`.
- **Acceptance Criteria:** Projects, analyses, findings, briefs, deliverables, and questions persist and reload with session isolation.
- **Testing:** Integration tests for repository & route handlers.
- **Status:** NOT STARTED

## M4 — Frontend Integration
- **Tasks:** Implement `ApiAnalysisService`, env-based `getAnalysisService()`, `AbortController` & honest error UI in `LoadingScreen`, API-synced edits/checklists/questions, and source badge (`AI` / `Mock` / `Cached`).
- **Dependencies:** M2, M3.
- **Deliverables:** `src/services/analysis/api-client.ts`, updated store & feature screens.
- **Acceptance Criteria:** Full UI workflow works against `/api/v1/*`; failed AI requests show honest error (no silent mock fallback); mock mode still works when configured.
- **Testing:** Component tests + Vitest + Playwright e2e.
- **Status:** NOT STARTED

## M5 — Security and QA
- **Tasks:** Security headers in `next.config.ts`, security/privacy audit, fixed 9-scenario AI evaluation dataset, unit/integration/e2e test runs, bug fixes.
- **Dependencies:** M4.
- **Deliverables:** `tests/eval/dataset.json`, AI eval runner, security headers, full test report.
- **Acceptance Criteria:** All unit, integration, and e2e tests pass; AI eval report recorded in `docs/AI_EVALUATION.md`.
- **Testing:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`.
- **Status:** NOT STARTED

## M6 — Deployment Readiness
- **Tasks:** Production `npm run build`, migration verification, `.github/workflows/ci.yml`, update `CHANGELOG.md` and `KNOWN_ISSUES.md`, commit and push branch.
- **Dependencies:** M5.
- **Deliverables:** Passing CI/build, updated docs, pushed `feat/phase-2-backend-ai` branch.
- **Acceptance Criteria:** Production build succeeds; all Definition of Done items verified; changes pushed to `origin`.
- **Testing:** Full verification suite on clean build.
- **Status:** NOT STARTED
