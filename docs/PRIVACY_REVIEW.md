# Privacy Review — Scopely Phase 3

**Review Date:** 2026-12-07

---

## 1. Data Flow & Third-Party Processing

When `NEXT_PUBLIC_ANALYSIS_MODE=api` (default in `.env.local`):
1. **Browser -> Next.js API (`/api/v1/analyses`):** The user's project request is sent over HTTP(S) to the Next.js server.
2. **Next.js Server -> AI Provider:** The request text is transmitted to the configured third-party LLM provider (`gemini`, `openrouter`, `groq`, or `anthropic`) to generate structured scope findings.
3. **Next.js Server -> PostgreSQL:** Projects, analyses, findings, clarification questions, deliverables, and project briefs are persisted in PostgreSQL, scoped by `scopely_session`.
4. **Browser `localStorage`:** Up to `MAX_HISTORY = 8` analyses and local UI state are cached under `scopely-workspace-v1`.

When `NEXT_PUBLIC_ANALYSIS_MODE=mock`:
- All analysis runs deterministically in the browser via `MockAnalysisService`; no project data is sent to `/api/v1/analyses`, PostgreSQL, or external AI providers.

---

## 2. Verified Findings & Fixes

1. **[P0 — Fixed] Misleading "Nothing is sent to a server" copy:**
   - Updated [landing-page.tsx](file:///D:/scopely/src/features/landing/landing-page.tsx), [dashboard-screen.tsx](file:///D:/scopely/src/features/dashboard/dashboard-screen.tsx), [brief-editor-screen.tsx](file:///D:/scopely/src/features/brief/brief-editor-screen.tsx), [recent-screen.tsx](file:///D:/scopely/src/features/recent/recent-screen.tsx), and [workspace-shell.tsx](file:///D:/scopely/src/components/workspace-shell.tsx) so API mode honestly discloses server/session persistence rather than claiming browser-only storage.
2. **Third-Party AI Provider Data Retention (Potential Risk):**
   - Scopely uses free-tier / standard API keys for Gemini, OpenRouter, and Groq. Depending on the provider's free-tier terms, prompts sent to free-tier endpoints may be logged or used for model improvement unless a paid/zero-retention enterprise tier is configured. Scopely **must not** claim that third-party AI providers never retain user data unless verified against the active provider contract.
3. **Data Deletion:**
   - `DELETE /api/v1/projects/[id]` deletes the project and cascades to `analyses`, `findings`, `clarification_questions`, `deliverables`, and `project_briefs`, though there is currently no "Delete Project" button in the UI (`RecentScreen`).
   - There is no automated TTL/retention purge job for old anonymous `projects` rows in PostgreSQL.
