# System Design — Scopely

## 1. Major modules

| Module | Responsibility | Depends on |
| --- | --- | --- |
| Landing | Marketing narrative and entry point | shared components |
| Dashboard | Capture and validate the request | validation, store, samples |
| Analysis loading | Orchestrate staged analysis UX and transition | analysis service, store |
| Analysis results | Review, filter, and edit findings | store, domain selectors |
| Brief editor | Edit, save, copy the structured brief | store, brief selectors |
| Checklist | Track confirmed vs pending deliverables | store, selectors |
| Questions | Prioritised clarification and copy actions | store, selectors |
| Recent activity | Reopen locally stored analyses | store |
| Analysis service | Deterministic extraction and composition | fixtures, quote verifier, types |

## 2. Responsibilities in detail

### Analysis service
- Accept raw text and return one complete `AnalysisResult`.
- Detect project type and title.
- Extract confirmed findings with verbatim quotes.
- Detect ambiguous phrases with verbatim quotes.
- Generate missing fields without quotes.
- Verify all quotes against the request and drop or flag violations.
- Compose questions, brief fields, and deliverables.
- Never invent a quote and never mark a missing item as confirmed.

### Store
- Own the lifecycle of analyses and workspace edits.
- Persist without transforming domain objects.
- Expose narrow actions; components never mutate state directly.
- Cap history to eight analyses to keep storage small.

### UI features
- Render domain data; never contain extraction rules.
- Own ephemeral UI state (filters, dialogs, draft text, toasts).
- Validate user input through the shared schema.

## 3. Module relationships

```mermaid
flowchart LR
  Dashboard -->|request| Service[Analysis Service]
  Service -->|AnalysisResult| Store
  Store --> Results
  Store --> Brief
  Store --> Checklist
  Store --> Questions
  Store --> Recent
  Results -->|finding edits| Store
  Brief -->|brief edits| Store
  Checklist -->|toggle| Store
  Questions -->|copy| Clipboard
  Brief -->|copy| Clipboard
```

## 4. Screen-to-screen data flow

```mermaid
stateDiagram-v2
  [*] --> Landing
  Landing --> Dashboard
  Dashboard --> Loading: valid request
  Loading --> Results: analysis complete
  Loading --> Dashboard: cancel
  Results --> Brief
  Results --> Checklist
  Results --> Questions
  Brief --> Checklist
  Brief --> Questions
  Checklist --> Questions
  Results --> Dashboard: new analysis
  Recent --> Results: open stored analysis
  Brief --> Results
```

All workspace screens share the same current analysis. Navigation between them never discards edits; edits are committed to the store.

## 5. State transitions

### Analysis lifecycle
`idle → validating → analysing → complete | error`

- `idle`: dashboard, no pending request.
- `validating`: Zod parse on submit.
- `analysing`: loading screen timers run; service promise resolves.
- `complete`: result stored, current id set, redirect to results.
- `error`: service failure panel with retry; pending request retained.

### Brief lifecycle
`derived → dirty → saved → dirty …`

- Derived values come from the result plus saved overrides.
- Typing marks dirty locally.
- Save writes overrides and shows a toast.
- Navigation away without saving discards unsaved local draft; saved overrides remain.

### Checklist lifecycle
`unchecked ↔ checked`, persisted per analysis. Progress = checked / total.

## 6. Important business logic

1. **Quote integrity.** `validateFindings` checks `request.includes(quote)` for confirmed/unclear. Missing must have `null`. A violation is a programming error; the mock service throws in development and filters the finding in production.
2. **Status separation.** A finding has exactly one status. Missing findings never render a quote block.
3. **No silent assumptions.** Generated brief text uses "To be confirmed." for every unknown instead of plausible invented values.
4. **Determinism.** No `Math.random()`, dates derived from the clock only for `createdAt` metadata, IDs derived from stable input hash or sample id.
5. **Editing scope.** Editing a finding changes its statement only; the original quote remains unchanged and read-only.
6. **Delete/edit brief.** Users can clear any brief value. Clearing does not turn a confirmed field into confirmed if its status was missing; status badges are metadata from the analysis.

## 7. Domain model summary

```mermaid
classDiagram
  class AnalysisResult {
    id: string
    projectTitle: string
    request: string
    createdAt: string
    engine: "mock"
    findings: Finding[]
    questions: ClarificationQuestion[]
    brief: BriefField[]
    deliverables: Deliverable[]
    defaultChecked: string[]
  }
  class Finding {
    id: string
    status: confirmed|unclear|missing
    statement: string
    detail?: string
    quote: string|null
    category: string
  }
  class ClarificationQuestion {
    id: string
    priority: high|medium|low
    question: string
    reason: string
    relatedFindingId: string|null
    label: string
  }
  class BriefField {
    id: BriefFieldId
    label: string
    value: string
    status: confirmed|partial|unclear|missing
    statusLabel: string
  }
  class Deliverable {
    id: string
    title: string
    description: string
    group: confirmed|pending
    pendingLabel: string
  }
  AnalysisResult --> Finding
  AnalysisResult --> ClarificationQuestion
  AnalysisResult --> BriefField
  AnalysisResult --> Deliverable
```

Full field-level definitions are in `DATA_MODELS.md`.

## 8. Phase 1 vs Phase 2 architecture

| Concern | Phase 1 | Phase 2 |
| --- | --- | --- |
| Analysis | Deterministic mock service | AI provider behind same interface |
| Transport | Direct function call | `POST /api/analyses` |
| Persistence | localStorage | Database + auth-scoped records |
| Quote verification | Local substring check | Server-side verification before response |
| Errors | Local error panel | Typed API errors, retries, rate limits |
| History | Local list | Server project history |
| Export | Disabled | PDF/DOCX generation |
| Security | No data leaves device | Auth, encryption, retention policy required |

The UI and domain types remain stable across the transition; only the service implementation and data source change.

## 9. Design interpretation decisions

- The Stitch pages are 1024px-tall desktop compositions. They are implemented as fluid responsive pages, not fixed-height canvases.
- Login has no supplied auth screen. It routes to the workspace and is treated as a local session, with the sidebar stating "Local session only".
- "Recent Activity" is a real local history page because the navigation exposes it in every workspace screen.
- Export and Templates remain disabled with "Soon" badges, matching the design's own honesty.
- The design's Material Symbols are replaced by Lucide equivalents at the same optical size; the brand mark SVG is preserved.
