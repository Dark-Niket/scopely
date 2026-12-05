# Roadmap

## Phase 1 — Frontend mock prototype (current)

| Order | Workstream | Outcome |
| --- | --- | --- |
| 1 | Foundation | Next.js + TS + Tailwind + design tokens + shared components |
| 2 | Domain | Types, fixtures, deterministic mock analysis service, quote verifier |
| 3 | State | Persisted workspace store with hydration handling |
| 4 | Marketing | Landing page matching supplied design |
| 5 | Capture | Dashboard, validation, samples |
| 6 | Analysis | Loading orchestration and results dashboard with filters/editing |
| 7 | Outputs | Brief editor, deliverables checklist, clarification questions |
| 8 | Continuity | Recent activity, empty states, error states |
| 9 | Quality | Unit, component, browser tests; typecheck, lint, build |
| 10 | Polish | Responsive and accessibility pass; unslop design review |
| 11 | Release | Docs, commit, push, milestone report |

## Phase 2 — Backend and AI (next, not authorised)

Backend decision → schema/contracts → persistence → AI extraction → quote verification → auth → history → export → observability → security review.

## Phase 3 — Product maturity

Templates, export formats, multilingual support, richer editing, accounts.

## Phase 4 — Collaboration

Shared workspaces, client review, comments, approvals, versions.

## Phase 5 — Ecosystem

Integrations, estimation, organisation administration, analytics.

## Sequencing principles

- Ship a complete local experience before adding infrastructure.
- Do not add a dependency or service until a milestone needs it.
- Every phase ends with a working build, tests, and documentation.
