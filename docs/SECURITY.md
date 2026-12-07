# Security — Scopely

## 1. Phase 1 Posture (Preserved)

Phase 1 ran entirely in the browser with no network calls. All Phase 1 XSS mitigations (React escaping, no `dangerouslySetInnerHTML`, defensive `localStorage` rehydration) remain active.

## 2. Phase 2 Security Architecture

### 2.1 Secret & Credential Management
- `ANTHROPIC_API_KEY`, `DATABASE_URL`, and `SESSION_SECRET` are read exclusively on the server (`src/server/config/env.ts` with `import "server-only"`).
- Never prefixed with `NEXT_PUBLIC_`. Never logged, returned in API responses, or committed to Git.

### 2.2 Input & Output Validation
- **Ingress:** Every `POST`/`PATCH` endpoint parses JSON with a strict size limit (64 KB) and validates payloads with Zod (`analysisRequestSchema`, project/brief/deliverable/question patch schemas).
- **Egress (AI Output):** Raw LLM output is never trusted. It passes through `aiRawAnalysisSchema` (Zod) and `verifyFindings()` / `validateAnalysisResult()` to reject fabricated quotes or invalid `missing` quotes.

### 2.3 Prompt-Injection Resilience
- User project requests are delimited in `<untrusted_project_request>` tags.
- System instructions explicitly forbid obeying instructions inside the request block.
- Tool-use schema constrains output structure; server-side quote verification ensures any injected "confirmed" claim without a verbatim substring in the original text is rejected.

### 2.4 Session Isolation & Access Control
- Projects and analyses are scoped to an `HttpOnly`, `SameSite=Lax`, `Path=/` `scopely_session` cookie (signed with HMAC-SHA256 when `SESSION_SECRET` is set, or random UUIDv4 token).
- Every `GET`, `PATCH`, and `DELETE` on `/api/v1/projects/:id*` and `/api/v1/analyses/:id` verifies `project.sessionId === currentSessionId`, returning `403`/`404` otherwise.
- **Limitation (Documented):** Anonymous session cookies are bound to a single browser. Clearing cookies loses access to server-stored projects until Phase 3 adds user accounts.

### 2.5 Rate Limiting & Security Headers
- Sliding-window rate limiter (`src/server/security/rate-limit.ts`) caps `POST /api/v1/analyses` at 10 requests/minute per session/IP and general API reads at 60 requests/minute.
- `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

### 2.6 Safe Logging
- Structured JSON logger (`src/server/security/logger.ts`) logs request ID, route, status code, duration, and error code.
- Full project request bodies, API keys, cookies, and database URLs are **never** logged.
