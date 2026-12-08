# Public Launch Checklist — Scopely

## 1. Pre-Launch Validation Gate
- [ ] Execute Phase 5 Private Pilot (5–10 target users) and document real findings.
- [ ] Confirm core quote-verification invariant (`rejectedFindingCount === 0` on eval suite).

## 2. Engineering & Build Verification
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (all unit + component + API route tests).
- [ ] `npm run build` succeeds in production mode.
- [ ] `npm run test:e2e` passes on desktop and mobile viewports.

## 3. Production & Security Readiness *(Requires Owner Approval)*
- [ ] Production domain & HTTPS configured and verified.
- [ ] `DATABASE_URL`, `SESSION_SECRET` (32+ random chars), and commercial AI provider keys set in production env (never committed).
- [ ] `OPENROUTER_FREE_ONLY` / commercial provider failover verified for public traffic SLAs.
- [ ] Automated PostgreSQL backups enabled and restore tested.
- [ ] Persistent rate limiting / daily quota guardrails enabled (beyond in-memory `Map`).
- [ ] Error reporting and uptime alerting active on `/api/v1/health`.

## 4. Legal, Privacy & Support *(Requires Legal Review & Approval)*
- [ ] Public Privacy Policy published (reviewed by qualified legal counsel).
- [ ] Public Terms of Service published (reviewed by qualified legal counsel).
- [ ] Cookie / analytics disclosure published.
- [ ] Verified support email / feedback channel published.

## 5. Public Website & Go-To-Market
- [ ] Landing page copy accurate (no false "nothing sent to server" claims, no fake logos/testimonials, no unapproved pricing).
- [ ] Real product screenshots captured and verified on desktop & mobile.
- [ ] Launch announcement & community posts reviewed for accuracy.
