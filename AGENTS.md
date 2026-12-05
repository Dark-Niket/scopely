# AGENTS.md

Guidance for AI coding agents and humans working in this repository.

## 1. Product invariant — do not break

Scopely exists to prevent scope assumptions from becoming requirements.

- Every finding is exactly one of `confirmed`, `unclear`, or `missing`.
- `confirmed` and `unclear` findings **must** carry a quote that is a verbatim substring of the original request.
- `missing` findings **must** have `quote === null`.
- Missing information is always labelled **To be confirmed**. Never present it as agreed, assumed, or validated.
- The analysis must remain deterministic for identical input in Phase 1.
- Invalid analyses must never be persisted or rendered. Use `validateAnalysisResult`.

Run `npm test` after any change to the analyser, fixtures, verifier, or selectors.

## 2. Phase boundary

Phase 1 is frontend-only:

- No backend, database, auth provider, external AI API, analytics, or network calls.
- No secrets or environment variables with credentials.
- Do not claim AI understanding. The analyser is a deterministic rule-based simulator.
- Do not silently implement disabled features. Keep **Templates** and **Export** visibly marked **Soon** unless the user explicitly expands scope.
- Do not replace supplied design identity with a generic redesign. Preserve the tokens, layout, and voice.

## 3. Architecture

```text
src/app/          route entry points and metadata only
src/features/     screen composition and user interaction
src/components/   reusable presentation and shell primitives
src/lib/          pure helpers: validation, selectors, formatting, brief text
src/services/     analysis boundary: AnalysisService + mock + verifier
src/store/        Zustand persisted state and derived hooks
src/types/        domain contracts
src/mocks/        deterministic sample requests and fixtures
```

Rules:

- Keep analysis logic out of components. Components call `getAnalysisService()` or the store.
- Keep derived values in `src/lib/selectors.ts`, not duplicated across screens.
- New screens use `WorkspaceShell` for authenticated-looking workspace layout.
- Client components need `"use client"` and must tolerate pre-hydration rendering.
- Do not read `localStorage` during render. Use the hydrated store hooks.

## 4. Design system

Source of truth: `designs/stitch_scopely_ai_scope_clarifier/scopely_design_system.md` and `tailwind.config.ts`.

- Fonts: Inter for all UI; JetBrains Mono for counters and code-like text.
- Palette: sky-blue primary `#006398`, brand blue `#0284C7`, navy `#1E293B`, background `#F8FAFC`, white surfaces, slate borders.
- Status colours: success `#0C875E`, warning `#B36205`, error `#DC2626`.
- Radii: 4 / 8 / 12 / 16 / full. Use density-appropriate spacing tokens (`gutter-*`, `section`).
- 240px sidebar on desktop; content max widths follow the supplied screens.
- Icons: Lucide only, 16–20px in dense UI, consistent stroke width. No emoji icons.
- No gradients, glows, oversized marketing type, or decorative chrome that is not in the reference.
- Status must be conveyed by text as well as colour.

## 5. Interaction and accessibility

- Every input has a label. Every icon-only button has an `aria-label`.
- Dialogs: focus on open, Escape closes, Tab is contained, focus is restored.
- Mobile drawer: Escape closes, background scroll locks, `aria-expanded` reflects state.
- Validation errors use `role="alert"` and `aria-invalid` / `aria-describedby`.
- Copy actions must tell the truth: show a failure toast if the clipboard is unavailable.
- Respect `prefers-reduced-motion`.
- Keep touch targets at least 40×40px where practical.

## 6. Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

`npm run test:e2e` expects a production build and Chromium (`npx playwright install chromium`).

Do not report a check as passing unless you ran it in this environment. If something is skipped or failing, record it in `docs/KNOWN_ISSUES.md`.

## 7. Tests

- Unit: analyser counts, quote integrity, determinism, schema, selectors, store actions.
- Component: validation, filters, edit dialog, checklist progress, copy feedback, empty states.
- Browser: full happy path, persistence, filters, editing, copy, and mobile drawer.
- Prefer assertions on accessible roles and visible text.
- Every bug fix gets a regression test where practical.

## 8. Persistence

- Store key: `scopely-workspace-v1`.
- Version the storage shape when changing it and handle older/corrupt payloads without crashing.
- Keep history capped at `MAX_HISTORY` (8).
- Persist only user data, never transient loading state.

## 9. Documentation

Update the relevant docs when behaviour changes:

- `docs/DATA_MODELS.md` for schema changes.
- `docs/API_CONTRACTS.md` for service changes.
- `docs/DESIGN_INVENTORY.md` for screen changes.
- `docs/TASK_TRACKER.md` and `docs/MILESTONES.md` for status.
- `CHANGELOG.md` and `docs/KNOWN_ISSUES.md` before release.

## 10. Git

- Small, meaningful commits with imperative messages.
- Never force push.
- Never commit `node_modules`, `.next`, test artefacts, `.env*` secrets, or local agent state.
- Verify the remote and branch before pushing.
