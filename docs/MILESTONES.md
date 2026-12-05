# Milestones

## M0 — Discovery and documentation

**Description:** Establish project understanding, design inventory, stack, architecture, and repository.
**Tasks:** Inspect designs; inspect environment; write all Phase 0 docs; initialise Git; create GitHub repo; push.
**Deliverables:** Documentation set, `.gitignore`, README, AGENTS, CONTRIBUTING, initial commit.
**Acceptance criteria:** All 7 design files and design system inspected; inventory maps every screen; repo exists at `Dark-Niket/scopely`; `main` pushed.
**Dependencies:** Design access, Git, GitHub auth.
**Status:** COMPLETED (documentation), repo/push in M6.

## M1 — Foundation and design system

**Description:** Runnable Next.js app with the supplied tokens, fonts, icon policy, and shared shell components.
**Tasks:** Config, fonts, global styles, brand mark, buttons, pills, cards, sidebar, mobile drawer, toast, dialog primitives, store hydration.
**Deliverables:** App boots; all workspace screens render with the design system.
**Acceptance criteria:** `npm run dev` starts; tokens match design system; no console errors; mobile/desktop shell works.
**Dependencies:** M0.
**Status:** COMPLETED

## M2 — Analysis engine

**Description:** Deterministic mock analysis behind `AnalysisService` with quote integrity.
**Tasks:** Domain types, samples, analyser rules, coffee fixture, generic analyser, question/brief/deliverable builders, quote verifier, unit tests.
**Deliverables:** `analysisService.analyse()` returns complete typed results for three samples and arbitrary input.
**Acceptance criteria:** Coffee sample yields 5/3/6/6 counts; every non-missing finding quote is a verbatim substring; missing findings have null quotes; identical input is deterministic; tests pass.
**Dependencies:** M1.
**Status:** COMPLETED

## M3 — Request capture and analysis flow

**Description:** Dashboard input, validation, loading orchestration, results rendering.
**Tasks:** Landing page; dashboard; character count; samples; Zod validation; loading stages; error/empty states; results summary/filters; original request panel; finding edit dialog.
**Deliverables:** Working journey from landing to editable results.
**Acceptance criteria:** Empty input blocked with error; valid input produces analysis; filters work; edits persist; refresh retains state.
**Dependencies:** M2.
**Status:** COMPLETED

## M4 — Brief, checklist, and questions

**Description:** Complete the output surfaces.
**Tasks:** Brief editor with save/copy; deliverables progress; question grouping and copy; toasts.
**Deliverables:** All three screens functional and responsive.
**Acceptance criteria:** Brief edits save and copy; checklist progress accurate and persistent; individual and bulk copy work with feedback.
**Dependencies:** M3.
**Status:** COMPLETED

## M5 — History, polish, and quality

**Description:** Supporting history screen, accessibility, responsiveness, and validation suite.
**Tasks:** Recent Activity; empty states; unslop polish (icons, radii, motion, copy); unit/component/e2e tests; typecheck; lint; build.
**Deliverables:** Test reports, polished UI, updated docs.
**Acceptance criteria:** All quality commands pass; main workflow e2e passes; 360px layout usable; known issues documented.
**Dependencies:** M4.
**Status:** COMPLETED

## M6 — Release

**Description:** Final review, changelog, commit, push.
**Tasks:** Review diff; update tracker/milestones/changelog/known issues; final commit; push; verify remote.
**Deliverables:** Published Phase 1 prototype.
**Acceptance criteria:** Remote `main` contains verified commit; Definition of Done complete; report delivered.
**Dependencies:** M5.
**Status:** IN PROGRESS
