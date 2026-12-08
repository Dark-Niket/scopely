# Monetisation Strategy — Scopely

**Status:** Strategy Proposal (No billing or paid tiers implemented. Requires explicit approval before implementation.)  
**Date:** 2026-12-08

---

## 1. Strategic Principles

1. **Validate before monetising:** Phase 5 (real-world pilot) has not been completed. Scopely should not lock core value behind a paywall before proving that target users return to use it weekly.
2. **Keep the core invariant free to try:** Users must experience the Confirmed / Unclear / Missing + Quote Verification workflow on a real client request before hitting any upgrade gate.
3. **Price on workflow value, not raw token markup:** Freelancers and agencies value *saved pre-sales hours* and *avoided scope creep*, not raw API tokens.
4. **Do not build billing prematurely:** Implement payment infrastructure (Stripe/Razorpay) only after pilot users confirm willingness to pay and user accounts (authentication) exist.

---

## 2. Recommended Monetisation Path (Phased)

| Stage | Goal | Monetisation State |
| --- | --- | --- |
| **Stage 1: Private Pilot & Early Access (Now)** | Validate accuracy, trust, and repeat usage with 5–10 real users. | **100% Free** (rate-limited for cost protection). |
| **Stage 2: Accounts + Free vs. Pro Launch** | Introduce user accounts, persistent cross-device history, and PDF/DOCX brief export. | **Freemium:** Free tier (capped monthly analyses) + Pro subscription for active freelancers. |
| **Stage 3: Agency & Team Expansion** | Shared workspaces, client review links, custom templates, team admin. | **Team Tier** (per-workspace or per-seat). |

---

## 3. Feature Gating Hypotheses (Not Yet Committed)

| Capability | Free (Hypothesis) | Pro (Hypothesis) | Team (Hypothesis) |
| --- | --- | --- | --- |
| Core scope analysis (Confirmed / Unclear / Missing + Quotes) | Included (e.g., 5–10/month) | Higher limit (e.g., 100/month or fair-use) | Shared pool (e.g., 300+/month) |
| Editable project brief & deliverables checklist | Included | Included | Included |
| Clipboard copy (brief & questions) | Included | Included | Included |
| Cross-device saved project history | Limited (e.g., last 5–8 projects) | Unlimited | Unlimited |
| PDF / DOCX / Markdown file export *(currently "Soon")* | Not included | Included | Included |
| Reusable project templates *(currently "Soon")* | Not included | Included | Shared team templates |
| Shared workspaces & client review links *(future)* | Not included | Not included | Included |

---

## 4. Risks & Open Questions

- **Free-tier abuse:** Anonymous sessions can clear cookies to bypass simple session limits. Account-based auth + IP/email rate limiting is a prerequisite for a generous free tier.
- **Payment gateway for Indian founder/audience:** If targeting both Indian and international users, evaluate **Razorpay** (India + international cards/UPI) vs. **Paddle / Lemon Squeezy / Polar** (Merchant of Record handling global SaaS tax/VAT compliance).
- **Willingness to pay:** Must be tested directly during the Phase 5 pilot before committing to a price point.
