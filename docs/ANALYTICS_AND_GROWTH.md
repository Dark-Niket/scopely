# Analytics and Growth Infrastructure — Scopely

**Status:** Specification & Privacy Guardrails (No paid analytics SDKs installed without approval)  
**Date:** 2026-12-08

---

## 1. Privacy Invariant (Non-Negotiable)

> **Never send full project descriptions, confidential requirements, verbatim quotes, or complete generated briefs to any analytics service.**

All product events must be strictly metadata-only (counts, booleans, durations, error codes, and anonymous session/project IDs).

---

## 2. Core Event Taxonomy

| Event Name | Trigger | Allowed Metadata | Purpose |
| --- | --- | --- | --- |
| `project_created` | First/new project row created | `isSample` (bool) | Measure intake volume |
| `analysis_started` | `POST /api/v1/analyses` invoked | `requestLengthBucket`, `engine` | Funnel top |
| `analysis_completed` | Validated result returned | `durationMs`, `confirmedCount`, `unclearCount`, `missingCount`, `rejectedFindingCount` | Completion & quality monitoring |
| `analysis_failed` | Analysis returns 4xx/5xx | `errorCode`, `provider` | Reliability tracking |
| `brief_edited` | User modifies brief field | `fieldCountEdited` | Engagement signal |
| `brief_saved` | User saves brief (`PATCH /brief`) | `syncedToServer` (bool) | Core value realization |
| `questions_copied` | User copies 1 or all questions | `copyMode` (`single` \| `all`), `count` | Real-world client follow-up signal |
| `returning_user` | Existing session returns > 24h later | `daysSinceLastVisit` | Retention |

*(Future events once auth & billing are approved: `registration_completed`, `first_project_created`, `subscription_started`.)*

---

## 3. Key Product & Unit-Economics Metrics

| Metric | Formula | Why It Matters (Anti-Vanity) |
| --- | --- | --- |
| **Activation Rate** | `% of new sessions that complete >= 1 analysis AND copy questions or save a brief` | Proves the user reached real workflow value, not just a page load. |
| **Analysis Completion Rate** | `analysis_completed / analysis_started` | Tracks reliability, timeout, and validation health. |
| **Brief Save Rate** | `sessions with brief_saved / sessions with analysis_completed` | Measures whether generated briefs are useful enough to keep/edit. |
| **Question Copy Rate** | `sessions with questions_copied / sessions with analysis_completed` | Strongest proxy for real client-facing utility. |
| **Week-2 / Month-1 Retention** | `% of activated sessions returning in week 2 / month 1` | Real indicator of repeat scoping need. |
| **Cost per Analysis** | `Total AI provider spend / analysis_completed` | Protects gross margins. |
| **AI Cost per Active User** | `Monthly AI spend / monthly active users` | Validates Free/Pro tier limits. |
| **Conversion Rate** *(post-billing)* | `Paid users / activated free users` | Measures monetisation viability. |

### Vanity Metrics Explicitly Avoided
- Raw landing-page hits without activation.
- Total analyses run by internal testing/sample clicks.
- Cumulative signups without repeat usage.

---

## 4. Implementation Approach (Zero Paid SDKs Today)

- **Phase 6 Baseline:** Leverage existing structured server logs (`src/server/security/logger.ts`) for `analysis_completed` and `analysis_failed` events (already logging `durationMs`, `status`, `errorCode`, `rejectedFindingCount` without PII).
- **Next Step (Requires Approval):** Aggregate server-side event counts in PostgreSQL or connect a privacy-first analytics tool (e.g., self-hosted Plausible/Umami or PostHog EU/self-hosted) only after explicit approval.
