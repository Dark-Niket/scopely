# End-to-End Test Results — Scopely Phase 3

**Test Date:** 2026-12-07
**Environment:** Local production build (`npm run build && npm run start`) with live PostgreSQL (`DATABASE_URL`) and live AI (`gemini-2.5-flash` + Groq failover).

---

## 1. Automated Browser E2E (`npm run test:e2e`)

Executed via Playwright (`msedge` desktop + `mobile-msedge` 360px):

| Spec | Result | Duration | Notes |
| --- | --- | --- | --- |
| `e2e/journey.spec.ts` | **PASSED** | `8.2s` | Landing -> Dashboard -> Live AI Analysis -> Results filters -> Edit finding -> Brief editor save -> Deliverables toggle -> Questions copy -> Reload persistence check |
| `e2e/responsive.spec.ts` (desktop) | **PASSED** | `427ms` | Workspace navigation & overflow check |
| `e2e/responsive.spec.ts` (mobile) | **PASSED** | `851ms` | Mobile drawer open/close, Escape, overflow check |

**Regression caught during E2E:** Playwright uncovered a React 19 / Zustand v5 `useSyncExternalStore` infinite-loop crash on `/questions` caused by returning fresh `{}` references inside `useQuestionReviews`. Fixed in [hooks.ts](file:///D:/scopely/src/store/hooks.ts) and [workspace.ts](file:///D:/scopely/src/store/workspace.ts) using module-level stable empty constants (`EMPTY_FINDING_EDITS`, `EMPTY_CHECKED`, `EMPTY_QUESTION_REVIEWS`), then rebuilt and re-verified (`3 passed`).

---

## 2. Live API & PostgreSQL Workflow Probe

Executed against `npx next start -p 3099`:

| Flow / Edge Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| `GET /api/v1/health?probe=db` | `200`, `databaseReachable: true` | `200`, `databaseReachable: true` (`444ms`) | **PASSED** |
| `GET /api/v1/projects` | `200` with session projects | `200` | **PASSED** |
| `GET /api/v1/projects/[id]` | `200` with latest analysis | `200` | **PASSED** |
| `PATCH /api/v1/projects/[id]` (finding edit) | `200` | `200` | **PASSED** |
| `PATCH /api/v1/projects/[id]/brief` | `200` | `200` | **PASSED** |
| `PATCH /api/v1/projects/[id]/deliverables/[did]` | `200` | `200` | **PASSED** |
| `PATCH /api/v1/projects/[id]/questions/[qid]` | `200` | `200` | **PASSED** |
| Reload `GET /api/v1/projects/[id]` | Edited title, overview, question `sent` persisted | Verified (`Edited Brief Title`, `Edited overview.`, `sent`) | **PASSED** |
| Forged unsigned UUID cookie access | Rejected (`404`) | `404` | **PASSED** |
| Malformed UUID (`/api/v1/projects/not-a-uuid`) | `400 VALIDATION_ERROR` | `400` | **PASSED** |
| Too-short input (`"too short"`) | `400 VALIDATION_ERROR` | `400` | **PASSED** |
| Cleanup (`DELETE /api/v1/projects/[id]`) | `200` | `12 / 12` test projects deleted | **PASSED** |
| Rate limit on repeated unauthenticated `400`s | `429` after 10 | `11 × 400` (`triggered429: false`) | **FAILED (P2)** — `400` responses do not attach `scopely_session` cookie |

---

## 3. Untested / Blocked Scenarios

- **User login/registration:** Not implemented (Scopely uses anonymous `scopely_session` cookies).
- **External production deployment URL:** Not present in repo; all tests ran against local production `next start`.
- **Simulated DB outage / mid-stream network drop / concurrent multi-tab writes:** Not automated; error-handling paths are covered via unit tests (`errors.test.ts`, `api-client.test.ts`).
