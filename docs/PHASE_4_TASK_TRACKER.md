# Phase 4 Task Tracker — Scopely

**Last Updated:** 2026-12-07
**Branch:** `feat/phase-4-ux-refinement`

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| P4-00 | Inspect codebase & create `docs/PHASE_4_UX_AUDIT.md` | P0 | **DONE** | Baseline checks: 93 tests, lint, typecheck pass |
| P4-01 | Replace misleading `Login` CTA on Landing Page | P0 | **IN PROGRESS** | `src/features/landing/landing-page.tsx` |
| P4-02 | Brief Editor provenance (`AI Draft` / `Edited`), field reset, accurate `Saved` state, `beforeunload` guard | P1 | **PENDING** | `src/features/brief/brief-editor-screen.tsx` |
| P4-03 | Results Screen `Edited` badge, `Reset` action, linked clarification question preview, tablet grid fix | P1 | **PENDING** | `src/features/results/results-screen.tsx` |
| P4-04 | Questions Screen `reason` display, explicit status selector, `clientAnswer` persistence & sync | P1 | **PENDING** | `src/features/questions/questions-screen.tsx`, `src/store/workspace.ts` |
| P4-05 | Recent Activity project deletion with confirmation dialog (`DELETE /api/v1/projects/[id]`) | P1 | **PENDING** | `src/features/recent/recent-screen.tsx`, `src/services/analysis/api-client.ts` |
| P4-06 | Dashboard 3-sample quick-picks, `Min 20 characters` hint, `Ctrl/Cmd+Enter` submit, LoadingScreen elapsed reassurance | P2 | **PENDING** | `dashboard-screen.tsx`, `loading-screen.tsx` |
| P4-07 | Enforce `>= 40×40px` touch targets & mobile/tablet responsiveness | P2 | **PENDING** | `workspace-shell.tsx`, `edit-finding-dialog.tsx`, `results-screen.tsx`, etc. |
| P4-08 | Privacy-safe product instrumentation (`src/lib/telemetry.ts`) | P2 | **PENDING** | Zero-PII, bounded ring buffer |
| P4-09 | Unit, component, a11y, responsive & E2E tests + Phase 4 docs & commit | P2 | **PENDING** | Vitest + Playwright + `PHASE_4_*.md` |
