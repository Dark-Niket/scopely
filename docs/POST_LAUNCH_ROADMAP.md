# Post-Launch Roadmap — Scopely

**Date:** 2026-12-08  
**Note:** Priorities below will be re-ordered based on Phase 5 Private Pilot and Early Beta feedback.

---

## P0 — Immediate Post-Pilot / Pre-Scale
1. **User Accounts & Authentication:** Email/password or magic-link/OAuth login, password recovery, account settings, self-service account deletion, and JSON/Markdown data export.
2. **Persistent Rate Limiting & Quotas:** Move from in-memory `rate-limit.ts` to Redis/Postgres-backed per-user/IP quotas.
3. **PDF / DOCX / Markdown Export:** Enable the currently disabled **Export (Soon)** button in the Brief Editor if pilot users confirm it is a top need.

## P1 — Growth & Monetisation Readiness (After Accounts + Legal)
1. **Reusable Project Templates:** Enable the **Templates (Soon)** workspace item for common project types (web, mobile, e-commerce, SaaS MVP).
2. **Billing Integration:** Implement approved pricing tier (e.g., Free / Pro / Team) with Stripe/Razorpay/MoR after willingness-to-pay validation.
3. **Privacy-Safe Analytics Dashboard:** Aggregate activation, completion, and retention metrics without storing raw user text.

## P2 — Collaboration & Ecosystem
1. **Shareable Read-Only Client Review Links:** Allow clients to answer clarification questions directly on a scoped link.
2. **Team Workspaces:** Multi-seat agency workspaces with shared project history.
3. **PM Tool Export:** One-click push of confirmed deliverables to Linear, Jira, or Notion.
