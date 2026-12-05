# Product Requirements — Scopely

**Version:** 1.0 (Phase 1)
**Status:** Approved for Phase 1 implementation
**Owner:** Product Architect

## 1. Problem statement

Clients send project requests as chats, emails, and quick calls. These messages mix facts, wishes, and omissions. Freelancers and small teams then quote or plan against assumptions, which leads to scope creep, unpaid revisions, and misaligned expectations.

Scopely turns an informal request into a structured, reviewable project brief. It separates what the client actually said from what is ambiguous and what is absent. It never converts an assumption into a confirmed requirement.

## 2. Target audience

| Audience | Primary need |
| --- | --- |
| Freelancers | Protect scope before quoting |
| Independent developers | Turn a vague ask into buildable requirements |
| Designers | Surface missing content, brand, and acceptance details |
| Small agencies | Standardise discovery across clients |
| Small project teams | Create a shared source of truth |
| Clients / requesters | See exactly what still needs a decision |

## 3. Product objectives

1. Make the confirmed / unclear / missing distinction unmistakable.
2. Preserve verbatim source quotations for every extracted finding.
3. Produce an editable brief, a deliverable checklist, and prioritised client questions.
4. Keep the user in control: every generated statement is reviewable and editable.
5. Demonstrate the whole product experience without a backend or AI service.

## 4. Core principle

Every finding belongs to exactly one class:

- **Confirmed** — explicitly stated in the request. Must carry a verbatim quote.
- **Unclear** — mentioned but not defined. Must carry a verbatim quote.
- **Missing** — absent from the request. Must never carry a fabricated quote. Shown as **To be confirmed**.

## 5. Functional requirements

### FR-1 Landing page
- Brand header, hero, product explanation, feature highlights, how-it-works, final CTA, footer.
- Primary CTA opens the workspace; navigation anchors scroll to sections.
- Product preview shows a realistic completed analysis.

### FR-2 Main dashboard / new analysis
- Sidebar workspace navigation and mobile drawer.
- Request textarea with 0–4,000 character counter.
- Clear-text action, example request insertion, inline validation.
- Submitting a valid request starts the analysis flow.
- Empty or too-short input is rejected with an accessible error.

### FR-3 Analysis loading
- Staged progress with named analysis stages, progress bar, and percentage.
- Automatic transition to results; cancel returns to the dashboard.
- Direct "view completed results" escape hatch for the demo.
- No pending request falls back to an empty/redirect state.

### FR-4 Analysis results
- Project title, status, summary counts.
- Collapsible verbatim original request.
- Status filters (all / confirmed / unclear / missing).
- Confirmed, unclear, and missing sections with source quotations.
- Inline edit dialog for finding statements; edits persist locally.

### FR-5 Project brief editor
- Editable title and ten brief sections.
- Per-section status badges (confirmed, partially unclear, needs confirmation, unclear, to be confirmed).
- Save changes with dirty/saved state and toast.
- Copy entire brief as plain text.
- Export is visibly disabled with a "Soon" badge.

### FR-6 Deliverables checklist
- Confirmed and pending groups.
- Checkbox completion with live progress (count and percentage).
- Pending items visibly marked "To be confirmed" or "Pending".
- Link to resolve pending items.

### FR-7 Clarification questions
- High, medium, and low priority groups with reasons.
- Copy an individual question.
- Copy all questions with numbering and priority context.
- Toast confirmation for copy actions.

### FR-8 Recent activity
- Local list of analyses created in this browser.
- Reopen an analysis and its saved workspace edits.

### FR-9 Cross-cutting
- Responsive desktop, tablet, and mobile layouts.
- Keyboard navigation, visible focus, labelled controls, ARIA live regions.
- Empty states, error states, and simulated-functionality labels.
- All data local to the browser. No network calls for product data.

## 6. Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-1 | TypeScript strict mode, no `any` in domain code |
| NFR-2 | Production build succeeds with no type or lint errors |
| NFR-3 | WCAG 2.1 AA colour contrast for text and controls |
| NFR-4 | Works at 360px, 768px, 1024px, and 1440px widths |
| NFR-5 | Deterministic mock analysis for identical input |
| NFR-6 | Domain logic isolated from React components |
| NFR-7 | No secrets, credentials, or third-party AI calls |
| NFR-8 | Core domain logic covered by unit tests |
| NFR-9 | Main workflow covered by a browser test |

## 7. MVP boundaries (Phase 1)

In scope:
- All screens represented in `designs/`.
- Deterministic local analysis, local persistence, editing, copying, and checklist state.

Out of scope:
- Authentication, accounts, real database, real AI, file upload, PDF/DOCX export, email sending, integrations, collaboration, payments, analytics.

Simulated and labelled as such:
- The analysis engine (rule-based mock, not AI).
- Recent activity (browser storage only).
- Export (disabled, "Soon").
- Templates (disabled, "Soon").
- Login (Phase 1 treats the workspace as a local session; no auth screen is supplied).

## 8. User stories

1. As a freelancer, I paste a client message and receive a structured analysis so I can quote with evidence.
2. As a freelancer, I can see which words were taken directly from the client so I can trust the extraction.
3. As a designer, I can see every missing decision so I can ask for it before starting.
4. As a developer, I can edit a generated statement that is phrased poorly without losing the quote.
5. As a project lead, I can copy the brief and questions into an email so the client can respond.
6. As a returning user, I can reopen a recent analysis in the same browser.

## 9. Acceptance criteria

- AC-1 A pasted coffee-shop request produces 5 confirmed, 3 unclear, and 6 missing findings, and 6 questions.
- AC-2 Every confirmed and unclear finding has a quote that appears verbatim in the request. Missing findings have `quote: null`.
- AC-3 Submitting whitespace or under 20 characters shows a validation error and does not navigate.
- AC-4 The analysis loading screen advances through all stages and lands on results.
- AC-5 Filters hide the other status sections and expose correct counts.
- AC-6 Editing a finding updates it everywhere it is displayed and survives reload.
- AC-7 Brief edits survive save + reload; copy includes title and all sections.
- AC-8 Checklist progress updates with each toggle and survives reload.
- AC-9 Questions copy individually and as a full numbered list.
- AC-10 All primary pages are usable at 360px without horizontal scrolling.
- AC-11 `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` pass.

## 10. Success measures for the prototype

- A reviewer can complete the full journey from landing page to copied questions in under three minutes.
- No reviewer mistake can turn an unclear or missing item into a confirmed fact.
- Every screen is recognisably derived from the supplied designs.
