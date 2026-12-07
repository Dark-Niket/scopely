# Privacy and Data Retention — Scopely Phase 2

## 1. Data Inventory

| Data Category | Stored Where | Purpose |
| --- | --- | --- |
| Project Request Text | PostgreSQL `projects.original_request` + browser `localStorage` | Preserve source text for quotation verification and user reference |
| Structured Analysis (findings, quotes, questions, deliverables, brief) | PostgreSQL (`analyses`, `findings`, `clarification_questions`, `deliverables`, `project_briefs`) + `localStorage` | Allow review, editing, and persistence across reloads |
| Anonymous Session Identifier (`scopely_session`) | `HttpOnly` cookie + `projects.session_id` | Isolate projects per browser session without requiring user accounts |
| Operational Logs | Server stdout/stderr (JSON) | Error diagnosis and latency tracking (request bodies and PII are NOT logged) |

No user accounts, emails, passwords, or payment details are collected in Phase 2.

## 2. External AI Subprocessor

- When `AI_PROVIDER=anthropic` is active, the normalised project request text is transmitted over TLS to the **Anthropic API**.
- **Important:** Do not assume zero data retention or zero training on API payloads without verifying the active Anthropic commercial API terms for the configured workspace/account.
- In `mock` mode (`NEXT_PUBLIC_ANALYSIS_MODE=mock`), no request text leaves the application.

## 3. Retention & Deletion

- **PostgreSQL:** Projects remain stored until deleted by the user via `DELETE /api/v1/projects/:id` (cascades to analyses, findings, questions, deliverables, and briefs) or purged by a scheduled retention cleanup (recommended: 90 days of inactivity for anonymous sessions).
- **Browser:** `localStorage` (`scopely-workspace-v1`) persists until the user clears site data or clicks clear workspace.
- **Deletion:** Users can delete individual projects via the API/UI, which executes a cascading delete in PostgreSQL.
