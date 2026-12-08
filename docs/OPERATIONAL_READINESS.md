# Production and Operational Readiness — Scopely

**Date:** 2026-12-08  
**Scope:** Verification of current codebase & operational gaps (No destructive tests, DNS changes, or production edits performed).

---

## 1. Operational Readiness Matrix

| Area | Current State in Repo | Readiness | Required Action / Gap |
| --- | --- | --- | --- |
| **Environment Config** | `src/server/config/env.ts` (`server-only`) reads `AI_PROVIDER`, provider keys, `DATABASE_URL`, `SESSION_SECRET`. | **Ready** | Ensure `SESSION_SECRET` (32+ random chars) and commercial AI keys are set in production host. |
| **Domain & HTTPS** | Not configured in repo. `session.ts` checks `x-forwarded-proto === "https"`. | **Blocked (Approval)** | Purchase/bind domain, verify TLS certificate, and test `Secure` cookie flag in production. |
| **Deployment Pipeline** | `.github/workflows/ci.yml` runs `typecheck`, `lint`, `test`, `build` (`mock` mode). | **Partial** | Add Playwright E2E to CI and configure preview/production deploy workflow on host (e.g., Vercel). |
| **Database Backups & Recovery** | Drizzle migrations in `drizzle/0000_rare_barracuda.sql`. No backup script/runbook. | **Needs Setup** | Enable automated daily backups / PITR on PostgreSQL provider (Supabase/Neon) and test a restore to staging. |
| **Monitoring & Alerts** | `/api/v1/health` endpoint exists; `logger.ts` outputs structured JSON. | **Partial** | Add external uptime monitor on `/api/v1/health` and error-rate alerting (e.g., Sentry or log drain) after approval. |
| **API Rate Limits** | `src/server/security/rate-limit.ts` uses an in-memory `Map` (10 analyses/min, 60 reads/min). | **Needs Hardening** | In-memory limits reset on serverless cold starts and do not share state across instances. Move to Redis/Upstash or Postgres-backed quotas for public scale. |
| **AI Usage Limits** | `FallbackAIProvider` fails over across OpenRouter/Groq/Gemini/Anthropic; 64 KB ingress limit; 4,000 char request cap. | **Partial** | Add daily per-session/per-user analysis cap and provider spend alerts in billing dashboard. |
| **Security Controls** | `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`. `HttpOnly` signed cookies + Zod + `<untrusted_project_request>` prompt delimiters. | **Ready** | Re-verify headers on live production domain; add CSP header in future hardening pass. |
| **Logging & Error Reporting** | `logger.ts` emits JSON logs without request bodies or secrets. Client errors log to console. | **Partial** | Add privacy-scrubbed server/client error aggregation before broad public launch. |

---

## 2. Recovery & Incident Procedure (Baseline)

1. **Rollback:** Because Phase 6 adds no destructive DB migrations, application regressions can be rolled back immediately by redeploying the previous known-good build.
2. **AI Provider Outage:** `FallbackAIProvider` automatically fails over across configured providers. If all providers fail, `/api/v1/analyses` returns a structured `503` without corrupting saved projects.
3. **Emergency Kill Switch:** Setting `NEXT_PUBLIC_ANALYSIS_MODE=mock` or removing provider keys prevents further AI spend while keeping the UI inspectable.
