# UX Review — Scopely Phase 3

**Review Date:** 2026-12-07
**Perspective:** First-time user evaluating onboarding, navigation, analysis flow, results, brief editor, questions, deliverables, error states, and mobile responsiveness.

---

## 1. Strengths

- **Clear value proposition & onboarding:** Landing page (`/`) and Dashboard (`/dashboard`) clearly explain Scopely's conservative approach, with 3 one-click sample requests and live character counter (`20..4,000`).
- **Evidence-first results:** Grouping into `A. Confirmed Requirements`, `B. Unclear Requirements`, and `C. Missing Information` with verbatim `Quote: "..."` blocks and `"To be confirmed"` badges makes it immediately obvious what is fact vs assumption.
- **Accessibility & responsiveness:** Skip link, `aria-label`s, focus trapping in `EditFindingDialog`, Escape/scroll-lock in mobile drawer, and 360px mobile layout verified via Playwright.

---

## 2. Friction Points & Fixes Applied

1. **[Fixed — P0] Contradictory storage messaging:** Screens claimed *"Nothing is sent to a server"* and *"Saved in this browser only"* even in API mode. Copy now accurately reflects API/session mode vs mock mode.
2. **[Fixed — P1] Ephemeral question review state:** Marking a question `Sent` / `Resolved` on `/questions` was lost on route navigation. Now persisted in `useWorkspaceStore` (`questionReviews`) as well as PostgreSQL.
3. **[Fixed — P1] Recent Activity blind to server projects:** `/recent` only showed `localStorage` items (max 8). It now fetches `GET /api/v1/projects` in API mode and lets users reopen server-persisted projects.
4. **[Fixed — P2] Premature 100% loading bar:** `LoadingScreen` hit 100% at 3.4s even when live AI took 5+ seconds. Progress now holds at 92% until the API completes.

---

## 3. Remaining UX Recommendations (P2/P3)

- **Delete project in UI:** `DELETE /api/v1/projects/[id]` exists on the backend, but `/recent` has no delete button.
- **Question `clientAnswer` UI:** The database and API (`PATCH /api/v1/projects/[id]/questions/[questionId]`) support storing `clientAnswer`, but `QuestionsScreen` only exposes `reviewStatus` cycling (`Open` -> `Sent` -> `Resolved`).
- **Export / Templates:** Deliberately disabled and marked **Soon** per Phase 1/2/3 scope boundaries.
