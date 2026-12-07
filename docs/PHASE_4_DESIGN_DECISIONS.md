# Phase 4 Design Decisions — Scopely

**Date:** 2026-12-07
**Branch:** `feat/phase-4-ux-refinement`

---

## 1. Preserve Visual Identity & Core Invariants
- **Decision:** Keep the existing Stitch design system (`Inter`, `JetBrains Mono`, `#006398` primary, `#1E293B` navy, `#F8FAFC` background, `#0C875E` / `#B36205` / `#DC2626` semantic tones, Lucide icons) and keep **Templates** and **Export** visibly marked **Soon** (`AGENTS.md` §2, §4).
- **Rationale:** Phase 4 refines usability, clarity, and trust without introducing decorative chrome or unapproved scope.

## 2. Landing & Onboarding Copy (`P4-01`)
- **Decision:** Replace the misleading `Login` header link on `/` with `Open Workspace` (and keep `Get Started` as the primary CTA), while clarifying that no account is required.
- **Rationale:** Scopely uses anonymous session cookies; a `Login` button that bypasses authentication undermines user trust.

## 3. Brief Editor Provenance & Save State (`P4-02`)
- **Decision:**
  - Compare each draft field against the original `analysis.brief` value (`isModified = current !== original`) and display an explicit provenance badge (`AI Draft` vs. `Edited`) plus a one-click `Reset` button per modified field.
  - Initialize `saveState` from whether `briefEdits[analysis.id]` already exists (`"saved"` when revisiting a saved brief, `"draft"` when untouched, `"unsaved"` on edit).
  - Add a `beforeunload` listener when `saveState === "unsaved"` to prevent accidental tab-close data loss, and add a quick link back to `/analysis/results`.
- **Rationale:** Satisfies Phase 4 §4 (users must distinguish AI-generated content from their own edits, revert safely, and revisit saved briefs with accurate status).

## 4. Analysis Results Traceability (`P4-03`)
- **Decision:**
  - Surface an `Edited` badge and `Reset` button on findings present in `findingEdits[analysis.id]`, using the existing `useWorkspaceStore.resetFinding()` action.
  - For `unclear` and `missing` findings, match `ClarificationQuestion` items via `relatedFindingId` and show a compact linked-question preview with a link to `/questions`.
  - Change the `unclear` grid from `md:grid-cols-3` to `md:grid-cols-2 lg:grid-cols-3` so tablet viewports (`768px–1023px`) do not cramp cards.
- **Rationale:** Connects findings to the questions they generated without hiding uncertainty or modifying classification logic.

## 5. Questions Workflow & Client Answer Capture (`P4-04`)
- **Decision:**
  - Render `question.reason` beneath each question so users understand *why* it matters.
  - Replace the opaque single-button status cycle with an accessible `<select>` or segmented status control (`Open`, `Sent`, `Resolved`, `Dismissed`) and an inline `Client Answer` note field persisted in `useWorkspaceStore` (`questionAnswers`) and synced via `PATCH /api/v1/projects/[id]/questions/[questionId]`.
- **Rationale:** Backend API and DB already support `clientAnswer`; surfacing it closes the loop between sending questions and updating scope.

## 6. Project Deletion in Recent Activity (`P4-05`)
- **Decision:** Add a `Delete` action with an accessible confirmation dialog on `/recent` for both local and server-persisted projects, calling `DELETE /api/v1/projects/[id]` when `projectId` is present and removing the item from `useWorkspaceStore`.
- **Rationale:** Resolves `P3-17` safely with explicit confirmation to prevent accidental deletion.

## 7. Privacy-Conscious Product Instrumentation (`P4-08`)
- **Decision:** Implement `src/lib/telemetry.ts` as a zero-PII, zero-network-cost local/session event logger (`trackEvent(name, meta)`) that strictly whitelists event names (`project_created`, `analysis_started`, `analysis_completed`, `analysis_failed`, `analysis_abandoned`, `brief_edited`, `brief_saved`, `brief_copied`, `questions_copied`, `project_deleted`) and numeric/enum metadata only (never request text, brief text, titles, or personal data). Stores a bounded ring buffer (max 50 events) in `sessionStorage` for debugging/inspection without external paid services.
- **Rationale:** Meets Phase 4 §7 privacy constraints and Phase 1/2/3 no-unapproved-service rules.
