# Phase 4 UX Audit — Scopely

**Date:** 2026-12-07  
**Branch:** `phase-4-ux-refinement`  
**Scope:** Existing Phase 2 product (Next.js App Router, local + API analysis modes, persisted workspace state).

## Inputs reviewed

- Product/agent constraints: `AGENTS.md`, `README.md`, `docs/PRODUCT_REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_INVENTORY.md`, `docs/KNOWN_ISSUES.md`.
- Existing implementation: landing, dashboard, loading, results, brief, deliverables, questions, recent activity, workspace shell, toast/dialog primitives.
- Existing tests: `src/features/dashboard/dashboard-screen.test.tsx`, unit tests, Playwright `e2e/journey.spec.ts` and `e2e/responsive.spec.ts`.
- Phase 3 artifacts: no Phase 3 audit/issue-tracker docs were present in the repository. This audit therefore uses current code + documented known issues as the baseline and avoids speculative rework.

## Audit summary

Scopely's core flow works and preserves the main product invariant (confirmed/unclear backed by evidence, missing marked "To be confirmed"). The main Phase 4 gaps are **trust/clarity mismatches introduced by Phase 2**, **first-run guidance**, and **making AI output easier to inspect without hiding uncertainty**.

## Findings (prioritised)

### P0 — Fix before polish (trust, correctness, first-run clarity)

| ID | Area | Problem | User impact | Planned change |
|---|---|---|---|---|
| P0-1 | Workspace shell / storage messaging | Sidebar/footer copy says "Local session only / Saved in this browser. No account, no server" and dashboard says "Stored in this browser only" regardless of mode. Phase 2 supports API-backed analysis and server sync for edits. | Misleads users about where data goes; undermines trust. | Make storage/processing copy mode-aware and honest: mock mode = browser-only simulation; API mode = request analysed via Scopely API, workspace edits saved locally and synced when available. Never claim cloud accounts/sync guarantees that don't exist. |
| P0-2 | First-time dashboard experience | Dashboard explains the task but not what Scopely will produce, what makes a good input, or what happens next. Only one sample is visible. | New users may paste too little context or not understand the value before running analysis. | Add a compact "How it works / what you'll get" panel, input guidance checklist, and visible sample options. Keep validation and deterministic flow. |
| P0-3 | Results interpretation | Results show counts and sections but do not explicitly teach the meaning of Confirmed/Unclear/Missing or the evidence rule. Missing cards are good but the page lacks a plain-language legend. | Users may misread uncertainty as fact or miss why quotes matter. | Add a "How to read this" explainer and clearer section subtitles/badges. Keep quotes visible; keep missing quote-less; add explicit "evidence from your request" labeling. |
| P0-4 | Brief save/sync feedback | Brief save toast says "Project brief changes saved locally" even when server sync is attempted; failure handling is inconsistent across screens. | Users cannot tell whether edits were only local or also synced. | Standardise save feedback: "Saved locally" / "Saved and synced" / "Saved locally; sync failed" with honest wording. Preserve local edits on re-analysis (already true per-analysis). |
| P0-5 | Questions review workflow | Review status is a small cycling button with no explanation; users may not discover it or understand states. | Hard to track what was sent/resolved; reduces usefulness of generated questions. | Make status an explicit control with clear labels and a short helper note. Keep copy actions truthful. |

### P1 — High-value usability improvements

| ID | Area | Problem | User impact | Planned change |
|---|---|---|---|---|
| P1-1 | Loading/progress | Loading states are clear but don't set expectation for evidence-based output or what to do on slow/failure cases. | Users may abandon or distrust the wait. | Add small expectation copy ("checking quotes, gaps, and contradictions") and keep cancel/retry paths obvious. |
| P1-2 | Empty states / navigation | Empty states are functional but don't guide the next best action beyond one CTA. Recent activity copy is browser-only. | New/returning users can get stuck. | Improve empty-state guidance and make recent-activity/storage copy honest. |
| P1-3 | Results actionability | "Resolve Pending Items" / next actions are present but not framed as a decision workflow. | Users may not know the recommended order (review findings -> answer questions -> finalise brief). | Add lightweight "Next step" cues without adding new features. |
| P1-4 | Brief editor confidence | Users can't easily tell which fields are AI-drafted vs edited/safe to edit. | Fear of overwriting or uncertainty about provenance. | Add subtle "AI-drafted, editable" context and last-saved state; keep section status labels. No silent overwrite. |

### P2 — Polish/accessibility/responsiveness

| ID | Area | Problem | User impact | Planned change |
|---|---|---|---|---|
| P2-1 | Mobile/responsive ergonomics | Some dense areas (results header/actions, question cards, summary grid) need spacing/stacking checks. | Mobile scanning is harder. | Adjust responsive spacing/wrapping; keep touch targets >= 40px. |
| P2-2 | Accessibility | Need to confirm labels, status text, focus visibility, dialog semantics, live regions, and reduced-motion behaviour after edits. | Keyboard/screen-reader users may miss state changes. | Fix any issues found; run lint/typecheck/tests/build and document limits (no full manual SR audit). |
| P2-3 | Visual consistency | Minor spacing/typography inconsistencies across screens. | Product feels less cohesive. | Use existing tokens/components; avoid redesign. |

## Non-goals / constraints

- No new backend dependencies, auth, analytics SDKs, or external network features.
- No change to analysis classification logic or quote invariants.
- No fake export/download feature; existing disabled Export remains "Soon".
- No destructive git actions.

## Implementation plan

1. **Audit documentation** (this file) + task tracker.
2. **P0 trust/copy fixes:** workspace shell, dashboard, loading, recent, brief/question sync messaging.
3. **P0 UX clarity:** dashboard onboarding/guidance, results "how to read" legend and evidence labels, questions review control.
4. **P1 workflow cues:** brief provenance/save state, next-step links/microcopy, empty-state improvements.
5. **P2 a11y/responsive polish:** focus/labels/spacing/mobile checks.
6. **Tests & verification:** update unit/component/e2e coverage for changed flows; run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` as feasible.
7. **Docs:** design decisions, implementation summary, test results, task tracker, changelog/known issues updates.

## Acceptance criteria for this phase

- A new user can understand Scopely's purpose and run an analysis without external instructions.
- Storage/processing copy is truthful for mock vs API modes.
- Results clearly distinguish confirmed/unclear/missing and show evidence without hiding uncertainty.
- Brief edits are clearly saved and not silently overwritten.
- Question review state is understandable.
- Desktop/mobile core flows pass automated checks.
