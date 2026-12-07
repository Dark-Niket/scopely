# Phase 4 UX & Product Experience Audit — Scopely

**Audit Date:** 2026-12-07
**Branch:** `feat/phase-3-validation` (baseline prior to Phase 4 branch)
**Scope:** End-to-end product experience, first-time user onboarding, AI analysis clarity, Project Brief editor, visual design system, responsive behavior, accessibility, and privacy-conscious instrumentation.
**Baseline Checks:** `npm run typecheck` (pass), `npm run lint` (pass), `npm test` (17 files, 93 tests pass).

---

## 1. Executive Summary

Phases 1–3 established a trustworthy core invariant (verbatim quote verification, explicit `To be confirmed` labeling for missing scope, deterministic/AI-backed analysis, and session-scoped PostgreSQL persistence) and resolved P0/P1 reliability and security issues (`docs/PHASE_3_ISSUES.md`).

However, inspecting the live frontend implementation (`src/features/`, `src/components/`, `src/store/`, `src/lib/`) reveals several high-impact UX friction points that prevent Scopely from feeling like a cohesive, polished SaaS product:

1. **Trust & Onboarding Friction:** The landing page header has a `Login` link that routes to `/dashboard` even though Scopely has no login/account system.
2. **Brief Editor Provenance & Save Clarity:** Users cannot tell which brief fields are still AI-generated vs. user-edited, cannot revert a field to the AI draft, and revisiting a saved brief displays a `"Draft"` badge instead of `"Saved"`.
3. **Analysis Results Traceability:** `resetFinding` and `ClarificationQuestion.relatedFindingId` / `reason` / `clientAnswer` exist in the domain model and store, but are not exposed in the UI. Users cannot see which findings they edited, revert them, or jump from an unclear/missing finding to its clarification question.
4. **Incomplete Project & Question Lifecycle:** Users cannot delete projects from `/recent` (despite `DELETE /api/v1/projects/[id]` existing) and cannot record client answers on `/questions` (despite `PATCH .../questions/[questionId]` supporting `clientAnswer`).
5. **Responsive & Touch-Target Gaps:** Multiple icon/text buttons fall below the `40×40px` touch target guideline (`AGENTS.md` §5), and the 3-column unclear-findings grid cramps on tablet viewports (`768px–1023px`).
6. **Missing Privacy-Safe Instrumentation:** No lightweight, PII-free product usage telemetry exists to measure funnel completion, brief edits/saves, copy actions, or abandonment.

---

## 2. Area-by-Area Inspection

### 2.1 First-Time User Experience (`/`, `/dashboard`, `/analysis/loading`)
- **Landing Page (`src/features/landing/landing-page.tsx`):**
  - **Issue:** Header renders `Login` (`href="/dashboard"`) next to `Get Started` (`href="/dashboard"`). Clicking `Login` enters the workspace with no login screen, eroding trust.
  - **Strength:** Clear value proposition (*"Stop guessing. Start scoping."*), 3-step explanation, and static preview card matching the actual results layout.
- **Dashboard (`src/features/dashboard/dashboard-screen.tsx`):**
  - **Issue:** Only one example card is visible at a time behind a *"Try another example"* toggle, hiding the breadth of supported project types (website, mobile app, e-commerce).
  - **Issue:** No `Ctrl+Enter` / `Cmd+Enter` submit shortcut and no minimum-length hint (`20` chars) until after a validation error fires.
- **Loading Screen (`src/features/loading/loading-screen.tsx`):**
  - **Issue:** Phase 3 capped the bar at 92% while waiting for slow AI responses, but there is no elapsed-time or "Taking a little longer than usual" reassurance when live AI takes 10+ seconds.

### 2.2 AI Analysis & Results Experience (`src/features/results/`, `src/features/questions/`)
- **Results Screen (`src/features/results/results-screen.tsx`):**
  - **Issue:** Edited findings show no `"Edited"` badge and offer no `"Reset to original"` action, even though `useWorkspaceStore.resetFinding()` is already implemented in `src/store/workspace.ts`.
  - **Issue:** Unclear and missing findings do not surface `relatedFindingId`-linked clarification questions or `question.reason`, forcing users to hunt across `/results` and `/questions`.
  - **Issue:** `sectionMeta.unclear.columns` uses `md:grid-cols-3`, which squeezes 3 cards side-by-side at `768px–1023px` tablet widths.
- **Questions Screen (`src/features/questions/questions-screen.tsx`):**
  - **Issue:** `question.reason` (why the question matters) is never rendered, reducing user confidence in why a question is prioritized.
  - **Issue:** `clientAnswer` is supported in the domain model and API (`PATCH /api/v1/projects/[id]/questions/[questionId]`), but there is no UI to record or view a client's answer.
  - **Issue:** Single-button status cycling (`Open -> Sent -> Resolved`) lacks clarity on what clicking will do next.

### 2.3 Project Brief Editor (`src/features/brief/brief-editor-screen.tsx`)
- **Issue (Provenance):** Users cannot distinguish AI-generated fields from fields they have manually edited.
- **Issue (Revert):** Users cannot revert an individual edited field back to the AI-generated value.
- **Issue (Save State Bug):** `saveState` always initializes to `"draft"` on mount, even when `useWorkspaceStore.briefEdits[analysis.id]` already has saved edits. Revisiting a saved brief misleads the user into thinking it is an unsaved/initial draft.
- **Issue (Navigation & Abandonment):** Leaving `/brief` with `saveState === "unsaved"` shows no `beforeunload` warning. Also, there is no quick back-link to `/analysis/results` from the brief header.
- **Note:** Keep **Export** visibly marked **Soon** per `AGENTS.md` §2.

### 2.4 Recent Activity & Project Management (`src/features/recent/recent-screen.tsx`)
- **Issue (P3-17):** No UI to delete a project/analysis from `/recent`, even though `DELETE /api/v1/projects/[id]` is implemented on the backend. Deleting must require explicit confirmation and remove both server and local state cleanly.

### 2.5 Visual Design System, Accessibility & Responsive Behavior
- **Touch Targets (`AGENTS.md` §5):** Several interactive controls are smaller than `40×40px` (drawer close `X`, dialog close `X`, finding `Edit` button, filter pills, `Clear text`, `Try another example`).
- **Consistency:** Design tokens in `tailwind.config.ts` (Inter + JetBrains Mono, `#006398` primary, `#1E293B` navy, `#F8FAFC` background, status containers) are clean and consistent; no aesthetic redesign is needed.

### 2.6 Product Instrumentation
- **Gap:** No privacy-safe client telemetry exists for `project_created`, `analysis_completed`, `analysis_failed`, `brief_edited`, `brief_saved`, `brief_copied`, `questions_copied`, or `analysis_abandoned`. Any instrumentation must strip/never accept request text, brief content, or personal data.

---

## 3. Prioritised Improvement Plan

| Priority | ID | Area | Improvement |
| --- | --- | --- | --- |
| **P0** | P4-01 | Onboarding / Trust | Replace misleading `Login` link in `LandingPage` header with `Open Workspace` and clarify no-account session model. |
| **P1** | P4-02 | Brief Editor | Add AI-origin vs. `Edited` badges per field, per-field `Reset to AI draft`, accurate initial `"Saved"` state when `briefEdits` exists, `beforeunload` unsaved-changes guard, and quick navigation to Results/Deliverables. |
| **P1** | P4-03 | AI Analysis Results | Show `Edited` indicator + `Reset` action on modified findings; link unclear/missing findings to their related clarification question(s); switch unclear grid from `md:grid-cols-3` to `md:grid-cols-2 lg:grid-cols-3`. |
| **P1** | P4-04 | Questions Workflow | Display `question.reason` for transparency; add inline `Client Answer` note editor persisted locally and via `PATCH .../questions/[questionId]`; improve status selector clarity. |
| **P1** | P4-05 | Project Management | Add Delete project/analysis action in `/recent` with confirmation dialog, removing from local store and calling `DELETE /api/v1/projects/[id]` when `projectId` exists. |
| **P2** | P4-06 | First-Time UX | Show all 3 sample request quick-picks on `/dashboard`, add `Min 20 characters` guidance + `Ctrl/Cmd+Enter` submit, and show helpful wait message on `/analysis/loading` after 5s. |
| **P2** | P4-07 | Accessibility & Mobile | Enforce `min-h-[40px]` / `40×40px` touch targets on mobile/interactive buttons, verify keyboard navigation & focus management across new controls, and test 360px/768px/1280px viewports. |
| **P2** | P4-08 | Instrumentation | Add privacy-conscious, zero-PII event tracker (`src/lib/telemetry.ts`) recording structural event names + non-sensitive metadata (counts/mode) in session memory / `navigator.sendBeacon`-free local ring buffer (no paid services, no external calls). |
| **P2** | P4-09 | Verification & Docs | Expand Vitest unit/component tests and Playwright E2E/responsive/a11y checks; document everything in `PHASE_4_DESIGN_DECISIONS.md`, `PHASE_4_IMPLEMENTATION.md`, `PHASE_4_TEST_RESULTS.md`, and `PHASE_4_TASK_TRACKER.md`. |
