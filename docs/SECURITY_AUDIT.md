# Security Audit — Scopely Phase 3

**Audit Date:** 2026-12-07
**Scope:** Authentication/session management, access control, API validation, AI prompt injection, secrets handling, HTTP security headers, and rate limiting.

---

## 1. Verified Findings & Remediations

| ID | Severity | Finding | Status | Verification |
| --- | --- | --- | --- | --- |
| SEC-01 | **P0** | `getOrCreateSession()` in [session.ts](file:///D:/scopely/src/server/security/session.ts) accepted unsigned raw UUID cookies when `SESSION_SECRET` was unset (`.env.local` had no `SESSION_SECRET`). | **FIXED** | Now always signs/verifies via HMAC-SHA256 using `SESSION_SECRET` or a CSPRNG process-ephemeral fallback. Verified by `session.test.ts` and live forged-cookie probe (`404`). |
| SEC-02 | **P1** | `[id]` route params in `/api/v1/projects/[id]/*` and `/api/v1/analyses/[id]` were passed unvalidated to Postgres `uuid` columns, causing `500 INTERNAL_ERROR`. | **FIXED** | Added `requireUuid()` in [errors.ts](file:///D:/scopely/src/server/http/errors.ts) across all UUID route handlers. Verified by `brief/route.test.ts` and live probe (`400 VALIDATION_ERROR`). |
| SEC-03 | **P1** | [gemini-provider.ts](file:///D:/scopely/src/server/ai/gemini-provider.ts) sent the Gemini API key in the URL query string (`?key=...`). | **FIXED** | Moved API key to `x-goog-api-key` request header. |
| SEC-04 | **P1** | Prompt injection attempts inside project requests. | **VERIFIED SAFE** | `<untrusted_project_request>` isolation + verbatim quote verification blocked `eval-11-prompt-injection` in live AI testing. |
| SEC-05 | **P2** | `rate-limit.ts` used an unbounded in-memory `Map` and only protected `POST /api/v1/analyses`. Additionally, `400` validation errors on `POST /api/v1/analyses` did not attach a session cookie, allowing repeated unauthenticated `400`s without hitting the per-session bucket. | **PARTIALLY FIXED / OPEN** | Added `MAX_BUCKETS = 5000` pruning in [rate-limit.ts](file:///D:/scopely/src/server/security/rate-limit.ts). Per-IP rate limiting + attaching cookies on `400` + distributed Redis/Upstash rate limiting remain recommended for multi-instance production. |
| SEC-06 | **P2** | `src/server/db/index.ts` sets `ssl: { rejectUnauthorized: false }` when SSL is active. | **OPEN** | Documented risk; supply CA cert in production if strict TLS verification is required. |
| SEC-07 | **Info** | No user accounts/authentication (`login`/`register`). Access control is anonymous `HttpOnly` cookie session scoping (`scopely_session`). | **VERIFIED** | Cross-session access to another user's project UUID returned `404 NOT_FOUND`. |

---

## 2. Security Headers & Secret Handling

- `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `poweredByHeader: false`.
- `src/server/security/logger.ts` logs structured JSON metadata only—never raw request bodies, API keys, cookies, or DB credentials.
- No secrets were committed to git or copied into documentation.

---

## 3. Untested / Blocked Areas

- Automated DAST/penetration scanning against an external cloud deployment (no external production URL in repo; tested against local `next start` only).
- `SESSION_SECRET` must be explicitly provisioned in production hosting environment variables so sessions survive server restarts/redeploys.
