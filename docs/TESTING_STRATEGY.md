# Testing Strategy

## 1. Principles

- Test domain behaviour directly; do not test implementation details.
- Verify the product's core promise: confirmed/unclear vs missing integrity.
- Cover the main user journey in a real browser.
- Never report a check as passing without running it.
- Prefer a small number of meaningful tests over broad snapshots.

## 2. Test layers

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit | Vitest | Analysis engine, quote verifier, schema, selectors, store actions |
| Component | Vitest + RTL + jsdom | Validation, filters, checklist, copy feedback, empty states |
| Browser | Playwright + Chromium | End-to-end main workflow and responsive smoke |
| Static | TypeScript, ESLint | Type and lint correctness |
| Build | `next build` | Production compilation |
| Manual | Browser + keyboard | Visual fidelity, focus order, responsive layout |

## 3. Required unit coverage

### Quote integrity
- Every confirmed/unclear quote is a verbatim substring of the request.
- Every missing finding has `quote === null`.
- A tampered quote is rejected by `validateAnalysisResult`.

### Coffee sample
- 5 confirmed, 3 unclear, 6 missing.
- 6 questions with priorities 2 high / 3 medium / 1 low.
- 8 deliverables, 4 confirmed / 4 pending, 2 default checked.
- Expected statements present ("Website requested", "Menu should be displayed").
- Missing items never contain quotes.

### Variation
- Mobile app sample differs from coffee sample in title and findings.
- Arbitrary request with "budget" stated does not produce a missing budget finding.
- Arbitrary request mentioning "shopify" produces e-commerce-flavoured requirements.
- Identical input produces stable output (deterministic).

### Schema
- Empty/whitespace rejected.
- 19 chars rejected; 20 accepted.
- 4,001 chars rejected; 4,000 accepted.
- Trimming applied.

### Store
- `addAnalysis` sets current, prepends, caps at 8.
- `updateFinding` affixes edit keyed by analysis id.
- `saveBriefEdits` merges overrides.
- `toggleDeliverable` adds/removes and persists.
- `loadAnalysis` switches current.

### Selectors
- Counts match findings.
- Checklist progress = checked / total, rounded percentage.
- Brief values merge saved overrides over defaults.

## 4. Component coverage

- Dashboard: counter updates; Clear appears; sample insert; submit empty shows error and does not navigate; valid submit stores pending request.
- Results: filters hide other sections; counts displayed; original request toggle; edit dialog can save.
- Checklist: toggling updates "x of 8 (y%)" and bar value.
- Questions: copy all builds a numbered list; failure path shows failure toast.
- Empty state: results with no current analysis shows CTA.

## 5. Browser scenario

1. Load `/` and assert hero and primary CTA.
2. Navigate to `/dashboard`.
3. Insert sample request.
4. Assert counter and textarea value.
5. Click Analyse Request.
6. Assert loading screen, then results within a bounded wait.
7. Assert 5/3/6 counts and quote text.
8. Filter to Missing; confirmed section hidden.
9. Edit a confirmed finding; assert updated statement.
10. Open Brief; change overview; save; reload; assert persistence.
11. Open Deliverables; toggle an item; assert progress.
12. Open Questions; copy all; assert toast.
13. Reload results; assert analysis persists.
14. Set viewport 375×812; assert navigation drawer opens and main content has no horizontal overflow.

Clipboard permissions are granted in the Playwright context; a fallback failure test may mock `navigator.clipboard`.

## 6. Accessibility checks (manual + assertions)

- All inputs have associated labels.
- Buttons have discernible text or `aria-label`.
- Dialog traps focus sufficiently for a prototype (focus on open, Escape closes, focus restored).
- Visible `focus-visible` ring on links, buttons, inputs, checkboxes.
- Status conveyed with text, not colour alone.
- Headings are hierarchical (h1 → h2 → h3).
- No keyboard traps; mobile drawer can be closed with Escape.

## 7. Responsive checks

- 360×800, 390×844, 768×1024, 1024×768, 1440×900.
- Sidebar drawer below `lg`; content full width; no horizontal scroll.
- Summary grid 2×2 on small screens, 4×1 on desktop.
- Landing preview stacks; result filters wrap; editor actions wrap.

## 8. Commands

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## 9. Exit criteria

- All unit/component tests pass.
- Playwright main journey passes.
- Typecheck, lint, and build pass.
- Any skipped or failing test is documented in `KNOWN_ISSUES.md` with a reason.


## 10. Phase 2 Testing Additions

- **Unit Tests:** Input/output Zod schemas, `output-validator.ts` (verbatim quote enforcement, fabricated quote rejection, `missing` quote null check), prompt construction, rate limiter, error envelope mapping, `ApiAnalysisService`.
- **Integration Tests:** `/api/v1/health`, `/api/v1/analyses`, `/api/v1/projects/*` route handlers with mocked `AIProvider` and repository/DB layer.
- **AI Evaluation Suite (`tests/eval/dataset.json`):** 9 canonical scenarios including ambiguous, contradictory, short, long, no-deadline, and prompt-injection requests.
- **E2E Tests:** Full workflow in mock mode (deterministic CI) plus optional live AI verification when credentials and DB are active.
