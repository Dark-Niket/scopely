# Legal, Privacy & Compliance Readiness — Scopely

> **Disclaimer:** This document is an engineering and operational readiness assessment—**NOT legal advice**. All public legal policies (Privacy Policy, Terms of Service, Data Processing Disclosures) **must be reviewed by qualified legal counsel** before publication.

---

## 1. Current Data Handling Posture

Based on `src/server/db/schema.ts`, `src/server/security/session.ts`, and `src/server/security/logger.ts`:
- **Collected:** Project request text, generated structured findings/brief/deliverables/questions, and an anonymous `HttpOnly` session ID cookie (`scopely_session`).
- **Not Collected Today:** Names, emails, passwords, phone numbers, payment card details, or third-party analytics profiles.
- **Logging:** Server logs record `requestId`, `route`, `status`, `durationMs`, and `errorCode`. Raw project requests and credentials are **never** logged.
- **External AI Subprocessors:** When `NEXT_PUBLIC_ANALYSIS_MODE=api`, request text is transmitted over HTTPS to the active AI provider (OpenRouter, Groq, Google Gemini, or Anthropic).

---

## 2. Required Launch Documents (Blocked Pending Legal Review)

| Document / Control | Why Needed | Flagged for Qualified Legal Review |
| --- | --- | --- |
| **Privacy Policy** | Disclose what data is collected, why, where it is stored (PostgreSQL + browser `localStorage`), AI subprocessor transmission, retention, and deletion rights. | **Yes** — verify exact wording, entity name, grievance officer contact, and cross-border transfer disclosures. |
| **Terms of Service** | Define acceptable use, intellectual property ownership (user owns their input/brief), AI output disclaimers (decision support, not legal/professional advice), and liability limits. | **Yes** — enforce limitation of liability and "no guarantee of project outcome" clauses. |
| **Cookie & Storage Notice** | Explain `scopely_session` (`HttpOnly`, strictly necessary for session isolation) and `localStorage` (`scopely-workspace-v1`). | **Yes** — confirm whether strictly-necessary exemption applies in target jurisdictions. |
| **AI Provider Data Terms** | Confirm commercial API terms (zero-training / retention windows) for Gemini, Groq, OpenRouter, and Anthropic before handling real client data. | **Yes** — free-tier AI endpoints may have different data retention/training terms than paid commercial APIs. |

---

## 3. Jurisdiction Readiness: India & International

### India — Digital Personal Data Protection Act, 2023 (DPDPA) & IT Act, 2000
- **Applicability:** Applies if Scopely processes digital personal data in India (or offers goods/services to individuals in India). Even without user accounts, **client project requests pasted by users may incidentally contain personal data** (e.g., client names, emails, phone numbers).
- **Key Requirements to Address:**
  1. **Clear Notice & Consent (Section 5 & 6):** Before a user submits a request in `api` mode, provide a clear notice that text is processed by Scopely and third-party AI providers, and advise against pasting sensitive personal data.
  2. **Right to Erasure & Correction (Section 12):** Provide a clear mechanism for users to delete their stored projects (UI + API) and contact a **Grievance Officer** / support contact.
  3. **Reasonable Security Safeguards (Section 8(5)):** TLS in transit, encrypted DB at rest (host-managed), signed `HttpOnly` cookies, and prompt-injection/XSS protections.
  4. **Data Breach Notification:** Maintain an incident response plan to notify the Data Protection Board of India and affected users if a personal data breach occurs.

### International (EU/UK GDPR, US/CCPA)
- **Data Minimisation:** Already strong (no accounts/PII required today).
- **Subprocessor & Cross-Border Transfers:** Disclose that AI inference and cloud DB hosting may process data outside the user's home country.
- **Account Deletion & Data Export:** Once user accounts are added in a future phase, self-service account deletion and JSON/Markdown data export must be built.

---

## 4. Security Incident Response Outline

1. **Detect & Contain:** Monitor `/api/v1/health`, error rates, and DB access logs. Rotate `SESSION_SECRET`, `DATABASE_URL`, and AI API keys immediately if compromise is suspected.
2. **Assess Scope:** Determine whether `projects` / `analyses` data or credentials were exposed.
3. **Notify:** Follow legal counsel's guidance on statutory breach notification timelines (DPDPA / GDPR).
4. **Remediate & Postmortem:** Patch root cause, add regression test, and update `docs/SECURITY.md`.
