# Support Process — Scopely

**Status:** Pre-launch operational template (Contact channels must be verified and approved before public publication.)

---

## 1. Support Channels (Pending Approval)

> **Important:** Do not publish personal emails or unverified support addresses on the live site until approved by the project owner.

- **Recommended Primary Channel:** Dedicated support email (e.g., `support@<approved-domain>`) and/or a structured GitHub Issues / feedback form link for beta users.
- **In-App Guidance:** Link to `USER_GUIDE.md` / FAQ for common self-service questions.

---

## 2. Issue Triage Categories

| Severity | Examples | Target Response (Launch Goal) |
| --- | --- | --- |
| **P0 — Critical** | App down (`/api/v1/health` failing), data leak, quote-verification bypass | Immediate investigation (< 4 hours) |
| **P1 — High** | All AI providers failing/rate-limited, brief save failing, broken mobile layout | Same business day (< 24 hours) |
| **P2 — Normal** | Confusing classification on a specific industry prompt, copy UX friction | Within 2–3 business days |
| **P3 — Feature Request** | PDF export, user accounts, Jira integration | Logged for post-launch roadmap review |

---

## 3. Standard Support Workflow

1. **Acknowledge & Protect Privacy:** Never ask users to send sensitive client passwords, API keys, or confidential NDAs in support tickets. Ask for an anonymised example if reproducing a prompt issue.
2. **Check Health & Logs:** Inspect `/api/v1/health` and structured server logs (`requestId`, `errorCode`, `status` — never raw request bodies).
3. **Reproduce Safely:** Test against `tests/eval/dataset.json` or a sanitised prompt.
4. **Close the Loop:** Record recurring usability issues in `docs/KNOWN_ISSUES.md` and feed them into the post-launch roadmap.
