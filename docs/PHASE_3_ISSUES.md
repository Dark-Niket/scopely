# Phase 3 Issues Register — Scopely

**Last Updated:** 2026-12-07

| ID | Severity | Area | Description | Status | Fix / Reference |
| --- | --- | --- | --- | --- | --- |
| P3-01 | **P0** | Security | `getOrCreateSession()` accepted unsigned raw UUID cookies when `SESSION_SECRET` was unset | **FIXED** | Always HMAC-SHA256 signs/verifies (`session.ts`); regression test in `session.test.ts` |
| P3-02 | **P0** | Privacy / Copy | UI claimed *"Nothing is sent to a server"* and *"Saved in this browser only"* in API mode | **FIXED** | Mode-aware honest copy in `landing-page.tsx`, `dashboard-screen.tsx`, `brief-editor-screen.tsx`, `workspace-shell.tsx`, `recent-screen.tsx` |
| P3-03 | **P1** | API / Validation | Malformed UUIDs in `/api/v1/projects/[id]/*` and `/api/v1/analyses/[id]` caused `500 INTERNAL_ERROR` | **FIXED** | Added `requireUuid()` in `errors.ts` and all UUID routes; tested in `brief/route.test.ts` |
| P3-04 | **P1** | Security / AI | `GeminiProvider` passed API key in URL query string (`?key=...`) | **FIXED** | Moved key to `x-goog-api-key` header (`gemini-provider.ts`) |
| P3-05 | **P1** | AI / Failover | `AnthropicProvider` was omitted from `buildDefaultFailoverChain()` | **FIXED** | Added `AnthropicProvider` to `fallback-provider.ts` |
| P3-06 | **P1** | AI / Integrity | Quote-verification failures in `pipeline.ts` threw `502` without failing over; 1-char quotes were accepted; all-missing fallback was allowed | **FIXED** | Added `validate` hook in `FallbackAIProvider` + `quote.length >= 2` & non-missing guard in `output-validator.ts` |
| P3-07 | **P1** | Frontend / State | `QuestionsScreen` stored `reviewOverrides` in ephemeral `useState`, losing state on navigation | **FIXED** | Persisted `questionReviews` in `useWorkspaceStore` (`workspace.ts`, `hooks.ts`) |
| P3-08 | **P1** | Frontend / DB Sync | `RecentScreen` ignored PostgreSQL (`GET /api/v1/projects`) and only showed `localStorage` | **FIXED** | Added `fetchProjects()` & `fetchProjectAnalysis()` integration in `recent-screen.tsx` |
| P3-09 | **P2** | UX / Loading | `LoadingScreen` hit 100% in 3.4s before slow live AI calls completed | **FIXED** | Capped progress at 92% until API promise resolves (`loading-screen.tsx`) |
| P3-10 | **P2** | AI / Resilience | `OpenAICompatProvider` had `MAX_RETRIES = 0` | **FIXED** | Set `MAX_RETRIES = 1` (`openai-compat-provider.ts`) |
| P3-11 | **P2** | Security / Stability | `rate-limit.ts` in-memory `Map` grew unboundedly | **FIXED** | Added `MAX_BUCKETS = 5000` expired-bucket pruning (`rate-limit.ts`) |
| P3-12 | **P2** | Observability | `/api/v1/health` did not probe live DB connectivity | **FIXED** | Added `?probe=db` executing `SELECT 1` (`health/route.ts`) |
| P3-13 | **P2** | Docs | `README.md` & `package.json` still described Phase 1 frontend-only prototype | **FIXED** | Updated `package.json`, `README.md`, `CHANGELOG.md`, `KNOWN_ISSUES.md` |
| P3-14 | **P2** | Security / Rate Limit | `400` validation errors on `POST /api/v1/analyses` did not attach session cookie, bypassing per-session rate limit for invalid payloads; in-memory limiter is per-instance | **OPEN** | Documented in `SECURITY_AUDIT.md`; recommend IP + Redis rate limiting in Phase 4 |
| P3-15 | **P2** | Performance | Sequential AI failover can reach 85s (`eval-08`), risking serverless timeouts | **OPEN** | Documented in `PERFORMANCE_REPORT.md` & `AI_EVALUATION_RESULTS.md` |
| P3-16 | **P2** | Database TLS | `src/server/db/index.ts` uses `rejectUnauthorized: false` for SSL | **OPEN** | Documented in `SECURITY_AUDIT.md` |
| P3-17 | **P3** | UX | No UI button for `DELETE /api/v1/projects/[id]` or `clientAnswer` input on `/questions` | **OPEN** | Documented in `UX_REVIEW.md` |
